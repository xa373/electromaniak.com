"use client";

import { Suspense, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";

interface VerifyItem {
  slug: string;
  name: string;
  variantName: string;
  qty: number;
  unitPriceCents: number;
}

interface VerifyResponse {
  ok: boolean;
  paid?: boolean;
  status?: string;
  paymentStatus?: string;
  order?: {
    number: string;
    totalCents: number;
    paymentMethod: string;
    items: VerifyItem[];
  };
  error?: string;
}

/** Événement GA4 purchase — uniquement après paiement Stripe vérifié. */
function pushPurchasePaid(order: NonNullable<VerifyResponse["order"]>) {
  try {
    const w = window as unknown as { dataLayer?: unknown[] };
    w.dataLayer = w.dataLayer ?? [];
    w.dataLayer.push({
      event: "purchase",
      ecommerce: {
        transaction_id: order.number,
        currency: "CHF",
        value: Number((order.totalCents / 100).toFixed(2)),
        payment_method: "Carte bancaire (Stripe)",
        items: (order.items ?? []).map((it) => ({
          item_id: it.slug,
          item_name: it.name,
          item_variant: it.variantName,
          quantity: it.qty,
          price: Number((it.unitPriceCents / 100).toFixed(2)),
        })),
      },
    });
  } catch {
    /* analytics jamais bloquant */
  }
}

function PaymentResultInner() {
  const params = useSearchParams();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return; // StrictMode : une seule exécution
    handled.current = true;

    const order = params.get("order");
    const sessionId = params.get("session_id");
    const cancelled = params.get("paiement");

    if (order && sessionId) {
      fetch(`/api/orders/verify?order=${encodeURIComponent(order)}&session_id=${encodeURIComponent(sessionId)}`)
        .then((r) => r.json())
        .then((data: VerifyResponse) => {
          if (data.ok && data.paid && data.order) {
            pushPurchasePaid(data.order);
            toast.success("Paiement confirmé !", {
              description: `Commande « ${data.order.number} » payée par carte — confirmation par e-mail sous 24 h.`,
            });
          } else if (data.ok) {
            if (data.paymentStatus === "unpaid") {
              toast.warning("Paiement non finalisé", {
                description: `Commande ${order} enregistrée — réessayez ou écrivez-nous sur WhatsApp, nous vous enverrons un lien de paiement.`,
              });
            } else {
              toast.info("Paiement en cours de validation", {
                description: `Commande ${order} — nous vous confirmons le paiement par e-mail sous 24 h.`,
              });
            }
          } else {
            toast.error("Vérification du paiement impossible", {
              description: data.error,
            });
          }
        })
        .catch(() => {
          toast.error("Vérification du paiement impossible", {
            description: "Vérifiez votre connexion — la commande reste enregistrée.",
          });
        });
    } else if (cancelled === "annule") {
      toast.info("Paiement annulé", {
        description: "Votre commande reste enregistrée — vous pouvez la payer depuis le lien reçu ou nous écrire sur WhatsApp.",
      });
    }
  }, [params]);

  return null; // composant invisible : toasts + analytics uniquement
}

/**
 * Gestion du retour Stripe Checkout (?order=…&session_id=…) et de
 * l'annulation (?paiement=annule). Monté une seule fois dans la page.
 */
export function PaymentResult() {
  return (
    <Suspense fallback={null}>
      <PaymentResultInner />
    </Suspense>
  );
}
