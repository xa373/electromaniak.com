import { NextResponse } from "next/server";
import { db, dbPathInfo } from "@/lib/db";
import { ensureDatabaseReady, explainDbError } from "@/lib/db-bootstrap";
import { stripeDiagnose } from "@/lib/stripe";
import { wooConfigured, wooPing } from "@/lib/woo";

/**
 * GET /api/health — diagnostic public de la configuration du site.
 *
 * Objectif : pouvoir vérifier À DISTANCE (une simple visite dans le
 * navigateur) pourquoi les paiements carte ne déclenchent pas la
 * redirection Stripe, sans accès au serveur ni aux logs Hostinger.
 *
 * Aucune donnée sensible n'est renvoyée : statuts booléens, mode
 * test/live, et messages d'erreur lisibles. La clé secrète ne quitte
 * jamais le serveur.
 *
 * Lecture rapide :
 *   - stripe.configured=false           → STRIPE_SECRET_KEY absente dans hPanel
 *   - stripe.apiCheck="échec"           → clé invalide / compte non activé
 *   - stripe.apiCheck="ok" + mode live  → encaissement réel opérationnel
 *   - database.status!="ok"             → problème de base SQLite
 *   - woocommerce.status!="ok"          → synchro WooCommerce inactive
 */

export const dynamic = "force-dynamic";

export async function GET() {
  const checks: Array<Promise<void>> = [];

  // — Base de données : auto-réparation (crée table si absente) puis
  //   requête minimale réelle — ce qui tourne aussi après un démarrage
  //   sans `prisma db push`. Enfin un sondage d'ÉCRITURE : une base lisible
  //   mais non inscriptible (dossier sans droits) doit être signalée —
  //   c'est la cause exacte de « Impossible d'enregistrer la commande ».
  let dbStatus = "ok";
  let dbDetail = "Base SQLite lisible.";
  checks.push(
    (async () => {
      const boot = await ensureDatabaseReady();
      try {
        await db.order.findFirst({ select: { number: true } });
        // UPDATE sans ligne modifiée : ouvre une transaction d'écriture
        // sans toucher aux données — échoue si la base est en lecture seule.
        await db.$executeRawUnsafe(
          `UPDATE "Order" SET updatedAt = updatedAt WHERE id = '__probe__'`
        );
        dbDetail = boot.detail;
      } catch (error) {
        dbStatus = "échec";
        dbDetail = explainDbError(
          error instanceof Error ? error.message : "Erreur base inconnue."
        );
      }
      if (!boot.ok) dbStatus = "échec";
    })()
  );

  // — Stripe : clé présente + appel API réel (balance.retrieve)
  const stripe = stripeDiagnose();

  // — WooCommerce : configuré ? l'API répond-elle ? (best-effort, 3 s max)
  let wooStatus = "non-configuré";
  let wooDetail = "WOOCOMMERCE_STORE_URL / clés absentes — synchro commandes inactive.";
  if (wooConfigured()) {
    wooStatus = "en-cours";
    wooDetail = "Vérification de l'API WooCommerce…";
    checks.push(
      (async () => {
        const ok = await wooPing();
        if (ok) {
          wooStatus = "ok";
          wooDetail = "API WooCommerce wp.electromaniak.com joignable.";
        } else {
          wooStatus = "échec";
          wooDetail =
            "API WooCommerce injoignable ou clés refusées — vérifiez WOOCOMMERCE_STORE_URL, WOOCOMMERCE_CONSUMER_KEY et WOOCOMMERCE_CONSUMER_SECRET.";
        }
      })()
    );
  }

  await Promise.race([
    Promise.all(checks),
    new Promise((resolve) => setTimeout(resolve, 4000)), // plafond global
  ]);
  if (wooStatus === "en-cours") wooStatus = "échec"; // timeout

  const stripeResult = await stripe;

  const healthy = dbStatus === "ok";

  return NextResponse.json(
    {
      ok: healthy,
      service: "electromaniak.com",
      time: new Date().toISOString(),
      env: process.env.NODE_ENV ?? "unknown",
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "(NEXT_PUBLIC_SITE_URL non définie)",
      database: {
        status: dbStatus,
        detail:
          dbPathInfo.fallbackReason !== null
            ? `${dbPathInfo.fallbackReason} — ${dbDetail}`
            : dbDetail,
        // path = chemin RÉELLEMENT utilisé (après repli automatique éventuel)
        path: dbPathInfo.effective,
        requestedPath: dbPathInfo.requested ?? "(DATABASE_URL non définie)",
        fallback: dbPathInfo.fallbackReason,
      },
      stripe: {
        configured: stripeResult.configured,
        mode: stripeResult.mode,
        apiCheck: stripeResult.apiCheck,
        detail: stripeResult.apiDetail,
      },
      woocommerce: { status: wooStatus, detail: wooDetail },
    },
    { status: healthy ? 200 : 503 }
  );
}
