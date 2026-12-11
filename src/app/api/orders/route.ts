import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { explainDbError } from "@/lib/db-bootstrap";
import { pushOrderToWooCommerce } from "@/lib/woo";
import {
  createCheckoutSession,
  stripeConfigured,
  stripeNotConfiguredDetail,
} from "@/lib/stripe";
import { productsBySlug } from "@/data/products";

/**
 * POST /api/orders — enregistre une commande avec son mode de paiement
 * (« rib » = virement bancaire, « carte » = carte bancaire via Stripe).
 * Aucune donnée bancaire ne transite ici — uniquement le mode choisi.
 *
 * Double enregistrement :
 *   1. base locale SQLite (source de vérité, numéro EM-XXXXXX),
 *   2. back-office WooCommerce wp.electromaniak.com via REST API
 *      (best-effort : si l'API est absente/injoignable, la commande
 *      reste valable et wooSynced=false est renvoyé).
 *
 * Paiement carte : création d'une session Stripe Checkout — le client est
 * redirigé vers la page hébergée par Stripe (aucune donnée de carte ne
 * touche ce serveur). Les prix sont TOUJOURS recalculés depuis le
 * catalogue serveur — ceux envoyés par le client ne sont jamais cru.
 */

const itemSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  variantName: z.string().min(1),
  qty: z.number().int().min(1).max(9),
  unitPriceCents: z.number().int().min(0),
  lineTotalCents: z.number().int().min(0),
});

const bodySchema = z.object({
  customer: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    phone: z.string().default(""),
    address: z.string().min(4),
    zip: z.string().min(2),
    city: z.string().min(2),
    country: z.string().min(2),
    notes: z.string().default(""),
  }),
  items: z.array(itemSchema).min(1),
  totalCents: z.number().int().min(0),
  paymentMethod: z.enum(["rib", "carte"]).default("rib"),
});

function generateOrderNumber(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sans I/O/0/1
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `EM-${code}`;
}

/** Total attendu, recalculé uniquement depuis le catalogue serveur. */
function expectedTotalCents(items: Array<{ slug: string; qty: number }>): number | null {
  let total = 0;
  for (const item of items) {
    const product = productsBySlug[item.slug];
    if (!product) return null; // slug inconnu → refus
    total += product.priceCents * item.qty;
  }
  return total;
}

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = bodySchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Données de commande invalides." },
        { status: 400 }
      );
    }

    const { customer, items, totalCents, paymentMethod } = parsed.data;

    // Anti-fraude : le panier serveur fait foi (slugs + prix du catalogue)
    const expected = expectedTotalCents(items);
    if (expected === null) {
      return NextResponse.json(
        { ok: false, error: "Article inconnu au catalogue." },
        { status: 400 }
      );
    }
    if (expected !== totalCents) {
      return NextResponse.json(
        { ok: false, error: "Total incohérent — veuillez réessayer." },
        { status: 400 }
      );
    }

    // Numéro unique (vérifie les collisions)
    let orderNumber = generateOrderNumber();
    for (let attempt = 0; attempt < 5; attempt++) {
      const existing = await db.order.findUnique({
        where: { number: orderNumber },
      });
      if (!existing) break;
      orderNumber = generateOrderNumber();
    }

    const order = await db.order.create({
      data: {
        number: orderNumber,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        address: customer.address,
        zip: customer.zip,
        city: customer.city,
        country: customer.country,
        notes: customer.notes,
        paymentMethod,
        itemsJson: JSON.stringify(items),
        totalCents: expected, // total validé serveur
      },
    });

    // Synchronisation WooCommerce (best-effort, jamais bloquante pour le client)
    const woo = await pushOrderToWooCommerce({
      orderNumber: order.number,
      customer,
      items,
      totalCents: expected,
      paymentMethod,
    });
    if (!woo.ok) {
      console.warn(`[orders] ${order.number} non synchronisée WooCommerce: ${woo.error}`);
    }

    // Paiement carte → session Stripe Checkout (redirection hébergée Stripe)
    let checkoutUrl: string | null = null;
    let cardFlow: "stripe" | "lien-manuel" = "lien-manuel";
    let stripeError: string | null = null;
    if (paymentMethod === "carte") {
      if (stripeConfigured()) {
        const session = await createCheckoutSession({
          orderNumber: order.number,
          email: customer.email,
          lines: items.map((it) => ({
            slug: it.slug,
            name: it.name,
            variantName: it.variantName,
            qty: it.qty,
          })),
        });
        if (session.url) {
          checkoutUrl = session.url;
          cardFlow = "stripe";
        } else {
          console.warn(`[orders] ${order.number} session Stripe: ${session.detail ?? session.error}`);
          stripeError = session.detail ?? session.error ?? "Erreur Stripe inconnue.";
        }
      } else {
        // Erreur serveur explicite — renvoyée UNIQUEMENT si la variable est
        // vide (lecture request-time, jamais de clé dans la réponse).
        stripeError = stripeNotConfiguredDetail();
      }
    }

    return NextResponse.json({
      ok: true,
      orderNumber: order.number,
      wooSynced: woo.ok,
      checkoutUrl,
      cardFlow,
      // Diagnostic transparent : pourquoi la redirection Stripe n'a pas eu lieu
      // (null quand tout est normal). Affiché au marchand via /api/health aussi.
      stripeError,
    });
  } catch (error) {
    // Détail réel de l'erreur renvoyé au client (aucun secret : message
    // Prisma/Stripe type « no such table », « unable to open database file »…)
    // traduit en cause + action à faire, + log complet côté serveur.
    const detail =
      error instanceof Error ? explainDbError(error.message) : "Erreur inconnue.";
    console.error("[POST /api/orders]", error);
    return NextResponse.json(
      { ok: false, error: "Erreur serveur lors de l'enregistrement.", detail },
      { status: 500 }
    );
  }
}
