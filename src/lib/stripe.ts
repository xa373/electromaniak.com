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
 * dégradé explicite, jamais de fausse promesse d'encaissement). La Raison
 * exacte de l'échec est renvoyée au client (champ stripeError) et visible
 * publiquement sur /api/health — diagnostic possible à distance.
 */

import Stripe from "stripe";
import { productsBySlug } from "@/data/products";

const SECRET_KEY = process.env.STRIPE_SECRET_KEY ?? "";
/** URL de base pour les redirections Stripe (prod = https://electromaniak.com). */
const BASE_URL =
  (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "") || "http://localhost:3000";

let client: Stripe | null = null;

function stripeClient(): Stripe | null {
  if (!SECRET_KEY.startsWith("sk_")) return null;
  if (!client) {
    try {
      // Sans apiVersion explicite : le SDK utilise sa version épinglée
      // (2026-11-18.endive) — stable au redéploiement.
      client = new Stripe(SECRET_KEY, { typescript: true });
    } catch (error) {
      // Ne doit JAMAIS casser la prise de commande : dégradé + diagnostic.
      console.error("[stripe] client non initialisé:", error);
      return null;
    }
  }
  return client;
}

export function stripeConfigured(): boolean {
  return SECRET_KEY.startsWith("sk_");
}

/** « test » | « live » si configurée, sinon null — jamais la clé elle-même. */
export function stripeMode(): "test" | "live" | null {
  if (!stripeConfigured()) return null;
  return SECRET_KEY.startsWith("sk_live_") ? "live" : "test";
}

/**
 * Traduit une erreur Stripe en message compréhensible par le marchand.
 * Ne divulgue rien de sensible — uniquement la cause du blocage.
 */
function explainStripeError(error: unknown): string {
  if (error instanceof Stripe.errors.StripeError) {
    switch (error.type) {
      case "StripeAuthenticationError":
        return "Clé API Stripe refusée (clé invalide, révoquée ou mauvaise mode test/live).";
      case "StripePermissionError":
        return "La clé Stripe n'a pas les permissions nécessaires sur ce compte.";
      case "StripeInvalidRequestError":
        return error.message || "Requête Stripe invalide.";
      case "StripeConnectionError":
        return "Impossible de joindre Stripe (réseau).";
      case "StripeRateLimitError":
        return "Trop de requêtes vers Stripe — réessayez dans quelques secondes.";
      default:
        return error.message || "Erreur Stripe inconnue.";
    }
  }
  if (error instanceof Error) return error.message;
  return "Erreur inconnue.";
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

export interface CheckoutResult {
  url: string | null;
  /** Code court pour le frontend (« stripe-non-configure », « stripe-erreur »…). */
  error?: string;
  /** Cause lisible en français — affichée sur /api/health, jamais de secret. */
  detail?: string;
}

/**
 * Crée la session Checkout à partir du catalogue réel (prix serveur,
 * jamais ceux du client). Renvoie l'URL de paiement ou la cause d'échec.
 */
export async function createCheckoutSession(input: CheckoutInput): Promise<CheckoutResult> {
  const stripe = stripeClient();
  if (!stripe) {
    return {
      url: null,
      error: "stripe-non-configure",
      detail: "STRIPE_SECRET_KEY absente ou invalide sur le serveur.",
    };
  }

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
    const detail = explainStripeError(error);
    console.error(`[stripe] session ${input.orderNumber} échouée:`, detail);
    return { url: null, error: "stripe-erreur", detail };
  }
}

export interface SessionCheck {
  paid: boolean;
  orderNumber?: string;
  /** Statut brut Stripe : paid / unpaid / processing (transmis au frontend). */
  paymentStatus?: string;
}

/**
 * Vérifie une session de paiement et confirme si elle est réellement payée.
 */
export async function isSessionPaid(sessionId: string): Promise<SessionCheck> {
  const stripe = stripeClient();
  if (!stripe) return { paid: false };

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return {
      paid: session.payment_status === "paid",
      paymentStatus: session.payment_status,
      orderNumber: (session.metadata?.order_number as string | undefined) ?? undefined,
    };
  } catch (error) {
    console.error("[stripe] vérification session échouée:", explainStripeError(error));
    return { paid: false };
  }
}

export interface StripeDiagnosis {
  configured: boolean;
  mode: "test" | "live" | null;
  /** Résultat d'un appel réel vers l'API Stripe (balance.retrieve). */
  apiCheck: "ok" | "échec" | "non-testé";
  apiDetail: string;
}

/**
 * Diagnostic complet pour /api/health : clé présente ? quel mode ?
 * l'API répond-elle réellement ? (Appel léger, aucune donnée sensible.)
 */
export async function stripeDiagnose(): Promise<StripeDiagnosis> {
  const configured = stripeConfigured();
  const mode = stripeMode();
  if (!configured) {
    return {
      configured: false,
      mode: null,
      apiCheck: "non-testé",
      apiDetail: "STRIPE_SECRET_KEY absente — le paiement carte utilise le mode dégradé (lien de paiement WooCommerce).",
    };
  }

  const stripe = stripeClient();
  if (!stripe) {
    return { configured, mode, apiCheck: "échec", apiDetail: "Client Stripe indisponible." };
  }

  try {
    await stripe.balance.retrieve();
    return {
      configured: true,
      mode,
      apiCheck: "ok",
      apiDetail: `Clé ${mode === "live" ? "LIVE" : "TEST"} acceptée par l'API Stripe.`,
    };
  } catch (error) {
    return { configured: true, mode, apiCheck: "échec", apiDetail: explainStripeError(error) };
  }
}
