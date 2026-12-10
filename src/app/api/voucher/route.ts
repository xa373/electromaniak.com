import { NextResponse } from "next/server";
import { explainDbError } from "@/lib/db-bootstrap";
import { db } from "@/lib/db";

export const runtime = "nodejs";

/**
 * POST /api/voucher — demande de Chèque Noël (200 CHF, bureaux & cockpits).
 *
 * Le chèque se récupère par e-mail : on enregistre l'adresse dans la table
 * VoucherRequest (status "a-envoyer") ; l'envoi réel du chèque est traité
 * par ElectroManiak sous 24 h.
 *
 * Robustesse (même exigence que /api/orders) :
 * - honeypot "website" rempli → succès factice (anti-spam silencieux) ;
 * - e-mail déjà enregistré → succès sans doublon (dédoublonnage doux) ;
 * - toute erreur SQL est traduite via explainDbError (message FR actionnable).
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SOURCES = new Set(["section-cheque-noel", "commande"]);

interface VoucherBody {
  email?: unknown;
  source?: unknown;
  website?: unknown;
}

export async function POST(request: Request) {
  let body: VoucherBody | null = null;
  try {
    body = (await request.json()) as VoucherBody;
  } catch {
    body = null;
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { ok: false, error: "Requête invalide." },
      { status: 400 }
    );
  }

  // Honeypot rempli → bot : succès factice, rien n'est enregistré
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true, duplicate: true });
  }

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email || !EMAIL_RE.test(email) || email.length > 200) {
    return NextResponse.json(
      {
        ok: false,
        error: "Adresse e-mail invalide — le chèque doit pouvoir vous être envoyé.",
      },
      { status: 400 }
    );
  }

  const source =
    typeof body.source === "string" && SOURCES.has(body.source)
      ? body.source
      : "section-cheque-noel";

  try {
    // Dédoublonnage doux : une seule demande par adresse (statut conservé)
    const existing = await db.voucherRequest.findFirst({
      where: { email },
      select: { id: true },
    });
    if (!existing) {
      await db.voucherRequest.create({ data: { email, source } });
    }
    return NextResponse.json({
      ok: true,
      message: "Chèque Noël réservé — envoi par e-mail sous 24 h.",
    });
  } catch (error) {
    const raw =
      error instanceof Error
        ? error.message
        : "Erreur inconnue lors de l'enregistrement du chèque.";
    console.error("[voucher]", raw);
    return NextResponse.json(
      {
        ok: false,
        error: "Erreur serveur lors de l'enregistrement du chèque.",
        detail: explainDbError(raw),
      },
      { status: 500 }
    );
  }
}
