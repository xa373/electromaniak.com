import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { pushOrderToWooCommerce } from "@/lib/woo";

/**
 * POST /api/orders — enregistre une commande avec son mode de paiement
 * (« rib » = virement bancaire, « carte » = carte bancaire via Stripe).
 * Aucune donnée bancaire ne transite ici — uniquement le mode choisi.
 * Confirmation par e-mail sous 24 h + bouton WhatsApp pré-rempli côté client.
 *
 * Double enregistrement :
 *   1. base locale SQLite (source de vérité, numéro EM-XXXXXX),
 *   2. back-office WooCommerce wp.electromaniak.com via REST API
 *      (best-effort : si l'API est absente/injoignable, la commande
 *      reste valable et wooSynced=false est renvoyé).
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
        totalCents,
      },
    });

    // Synchronisation WooCommerce (best-effort, jamais bloquante pour le client)
    const woo = await pushOrderToWooCommerce({
      orderNumber: order.number,
      customer,
      items,
      totalCents,
      paymentMethod,
    });
    if (!woo.ok) {
      console.warn(`[orders] ${order.number} non synchronisée WooCommerce: ${woo.error}`);
    }

    return NextResponse.json({
      ok: true,
      orderNumber: order.number,
      wooSynced: woo.ok,
    });
  } catch (error) {
    console.error("[POST /api/orders]", error);
    return NextResponse.json(
      { ok: false, error: "Erreur serveur lors de l'enregistrement." },
      { status: 500 }
    );
  }
}
