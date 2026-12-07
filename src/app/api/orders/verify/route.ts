import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isSessionPaid } from "@/lib/stripe";

/**
 * GET /api/orders/verify?order=EM-XXXXXX&session_id=cs_…
 *
 * Après retour de Stripe Checkout : vérifie auprès de Stripe que la
 * session est réellement payée, puis passe la commande en statut
 * « payée » dans la base. Idempotent — appelable plusieurs fois.
 */

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderNumber = searchParams.get("order") ?? "";
    const sessionId = searchParams.get("session_id") ?? "";

    if (!orderNumber.startsWith("EM-") || !sessionId.startsWith("cs_")) {
      return NextResponse.json({ ok: false, error: "Paramètres invalides." }, { status: 400 });
    }

    const order = await db.order.findUnique({ where: { number: orderNumber } });
    if (!order) {
      return NextResponse.json({ ok: false, error: "Commande introuvable." }, { status: 404 });
    }

    if (order.status === "payée") {
      return NextResponse.json({ ok: true, paid: true, status: order.status });
    }

    const result = await isSessionPaid(sessionId);
    if (!result.paid) {
      // « unpaid » = le client est revenu sans finaliser le paiement
      if (result.paymentStatus === "unpaid") {
        return NextResponse.json({
          ok: true,
          paid: false,
          status: order.status,
          paymentStatus: "unpaid",
        });
      }
      return NextResponse.json({ ok: true, paid: false, status: order.status });
    }

    // Sécurité : la session Stripe doit bien référencer cette commande
    if (result.orderNumber && result.orderNumber !== orderNumber) {
      console.warn(`[verify] ${orderNumber}: session ${sessionId} liée à ${result.orderNumber}`);
      return NextResponse.json(
        { ok: false, error: "Session et commande divergentes." },
        { status: 400 }
      );
    }

    await db.order.update({
      where: { number: orderNumber },
      data: { status: "payée" },
    });

    // Données réelles de la commande (pour l'événement analytics)
    let items: unknown = [];
    try {
      items = JSON.parse(order.itemsJson);
    } catch {
      items = [];
    }

    return NextResponse.json({
      ok: true,
      paid: true,
      status: "payée",
      order: {
        number: order.number,
        totalCents: order.totalCents,
        paymentMethod: order.paymentMethod,
        items,
      },
    });
  } catch (error) {
    console.error("[GET /api/orders/verify]", error);
    return NextResponse.json(
      { ok: false, error: "Erreur serveur lors de la vérification." },
      { status: 500 }
    );
  }
}
