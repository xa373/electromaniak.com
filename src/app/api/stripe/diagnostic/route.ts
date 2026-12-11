import { NextResponse } from "next/server";
import { stripeMode, stripeNotConfiguredDetail } from "@/lib/stripe";

/**
 * GET /api/stripe/diagnostic — endpoint de diagnostic dédié à la clé Stripe.
 *
 * Indique UNIQUEMENT l'état de configuration, jamais la valeur :
 *   {
 *     "configured": true|false,      ← Boolean(process.env.STRIPE_SECRET_KEY)
 *     "mode": "live"|"test"|null,    ← préfixe sk_live_/sk_test_ uniquement
 *     "detail": "…"                  ← action à faire si absente
 *   }
 *
 * La clé secrète n'est JAMAIS renvoyée, jamais loggée, jamais incluse
 * dans le bundle frontend : la lecture se fait exclusivement côté
 * serveur, au moment de la requête, via process.env.STRIPE_SECRET_KEY
 * (aucune constante de module — voir src/lib/stripe.ts).
 */

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  // Lecture request-time : présence vérifiée uniquement via Boolean(…).
  const configured = Boolean(process.env.STRIPE_SECRET_KEY);

  return NextResponse.json(
    {
      configured,
      mode: stripeMode(),
      detail: configured
        ? "STRIPE_SECRET_KEY présente — le paiement carte peut créer des sessions Stripe Checkout."
        : stripeNotConfiguredDetail(),
      checkedAt: new Date().toISOString(),
    },
    { status: 200 }
  );
}
