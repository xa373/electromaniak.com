/**
 * Stripe Checkout — côté serveur UNIQUEMENT (la clé secrète ne quitte
 * jamais l'API : jamais dans un composant client).
 *
 * Configuration (variable d'environnement Hostinger) :
 *   STRIPE_SECRET_KEY=sk_live_…   (ou sk_test_… pour le mode test)
 *
 * Flux :
 *   1. POST /api/orders enregistre la commande (SQLite + WooCommerce)
 *   2. si « carte » et clé configurée → création d'une session Checkout
 *      → le client est redirigé vers la page de paiement hébergée Stripe
 *   3. retour sur electromaniak.com/?order=…&session_id=… → GET
 *      /api/orders/verify vérifie le paiement et passe la commande en
 *      statut « payée ».
 *
 * Si la clé est absente ou Stripe injoignable, la commande reste valable :
 * le marchand encaisse ensuite via le lien de paiement WooCommerce (mode
 * dégradé explicite, jamais de fausse promesse d'encaissement).
 */

import Stripe from "stripe";
import { productsBySlug } from "@/data/products";

const SECRET_KEY = process.env.STRIPE_SECRET_KEY ?? "";
/** URL de base pour les redirections Stripe (prod = https://electromaniak.com). */
const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "") || "http://localhost:3000";

let client: Stripe | null = null;

function stripeClient(): Stripe | null {
  if (!SECRET_KEY.startsWith("sk_")) return null;
  if (!client) {
    // Sans apiVersion explicite : le SDK utilise sa version épinglée
    // (2026-11-18.endive) — stable au redéploiement.
    client = new Stripe(SECRET_KEY, { typescript: true });
  }
  return client;
}

export function stripeConfigured(): boolean {
  return SECRET_KEY.startsWith("sk_");
}

export interface CheckoutLine {
  slug: string;
  name: string;
  variantName: string;
  qty: number;
}

export interface CheckoutInput {
  orderNumber: string;
  email: string;
  lines: CheckoutLine[];
}

/**
 * Crée la session Checkout à partir du catalogue réel (prix serveur,
 * jamais ceux du client). Renvoie l'URL de paiement ou null en cas d'échec.
 */
export async function createCheckoutSession(
  input: CheckoutInput
): Promise<{ url: string | null; error?: string }> {
  const stripe = stripeClient();
  if (!stripe) return { url: null, error: "stripe-non-configuré" };

  try {
    const line_items = input.lines.map((line) => {
      const product = productsBySlug[line.slug];
      if (!product) {
        throw new Error(`produit-inconnu:${line.slug}`);
      }
      const image = product.images[0] ?? product.variants.find((v) => v.image)?.image;
      return {
        quantity: line.qty,
        price_data: {
          currency: "chf",
          unit_amount: product.priceCents, // prix du catalogue, recalculé côté serveur
          product_data: {
            name: `${product.name} — ${line.variantName}`,
            ...(image ? { images: [`${BASE_URL}${image}`] } : {}),
          },
        },
      };
    });

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: "fr",
      customer_email: input.email || undefined,
      line_items,
      payment_method_types: ["card"],
      metadata: { order_number: input.orderNumber },
      success_url: `${BASE_URL}/?order=${encodeURIComponent(input.orderNumber)}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${BASE_URL}/?paiement=annule`,
    });

    return { url: session.url ?? null };
  } catch (error) {
    console.error("[stripe] création session échouée:", error);
    return { url: null, error: "stripe-erreur" };
  }
}

/**
 * Vérifie une session de paiement et confirme si elle est réellement payée.
 */
export async function isSessionPaid(
  sessionId: string
): Promise<{ paid: boolean; orderNumber?: string }> {
  const stripe = stripeClient();
  if (!stripe) return { paid: false };

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return {
      paid: session.payment_status === "paid",
      orderNumber: (session.metadata?.order_number as string | undefined) ?? undefined,
    };
  } catch (error) {
    console.error("[stripe] vérification session échouée:", error);
    return { paid: false };
  }
}
