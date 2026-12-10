"use client";

import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  cartTotalCents,
  computeLines,
  useCart,
} from "@/store/cart";
import { useUi } from "@/store/ui";
import { useMounted } from "@/hooks/use-mounted";
import { formatChf } from "@/lib/format";
import { cartHasVoucherEligibleItem } from "@/lib/voucher";
import { Gift } from "lucide-react";
import { ProductImage } from "./ProductImage";

/**
 * Panier — Sheet droite, persisté localStorage (skeleton d'hydratation).
 */
export function CartSheet() {
  const cartOpen = useUi((s) => s.cartOpen);
  const setCartOpen = useUi((s) => s.setCartOpen);
  const setCheckoutOpen = useUi((s) => s.setCheckoutOpen);
  const lines = useCart((s) => s.lines);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const mounted = useMounted();

  const computed = computeLines(lines);
  const total = cartTotalCents(computed);
  // Chèque Noël 200 CHF — bureaux & cockpits, récupérable par e-mail
  const voucherEligible = cartHasVoucherEligibleItem(computed.map((l) => l.slug));

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent
        side="right"
        className="flex h-full w-[92vw] max-w-md flex-col gap-0 border-l border-neon/25 bg-card p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-white/10 px-5 py-4 text-left">
          <SheetTitle className="flex items-center gap-2 text-foreground">
            Votre panier
          </SheetTitle>
        </SheetHeader>

        {!mounted ? (
          /* Skeleton d'hydratation */
          <div className="flex-1 space-y-3 p-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="h-16 w-16 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <span
              aria-hidden="true"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-neon/10"
            >
              <ShoppingCart className="h-8 w-8 text-neon" />
            </span>
            <p className="text-sm font-medium text-foreground">Votre panier est vide</p>
            <p className="text-sm text-muted-foreground">
              Explorez la collection et ajoutez vos coups de cœur.
            </p>
            <button
              type="button"
              onClick={() => setCartOpen(false)}
              className="mt-2 min-h-[44px] rounded-xl bg-neon px-6 py-2.5 text-sm font-semibold text-arena transition-colors hover:bg-neon-soft"
            >
              Découvrir la boutique
            </button>
          </div>
        ) : (
          <>
            {/* Lignes */}
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {computed.map((line) => {
                return (
                  <article
                    key={line.key}
                    className="flex gap-3 rounded-xl border border-white/10 p-3"
                  >
                    <ProductImage
                      src={
                        line.product.variants.find((v) => v.name === line.variantName)
                          ?.image ?? line.product.variants[0]?.image
                      }
                      hex={
                        line.product.variants.find((v) => v.name === line.variantName)
                          ?.hex
                      }
                      label={line.product.name}
                      alt={`${line.product.name} — ${line.variantName}`}
                      size="sm"
                      className="h-16 w-16 shrink-0 rounded-lg bg-steel"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {line.product.name}
                          </p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                            <span>{line.variantName}</span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(line.key)}
                          aria-label={`Retirer ${line.product.name} — ${line.variantName} du panier`}
                          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setQty(line.key, line.qty - 1)}
                            aria-label="Retirer une unité"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 text-foreground transition-colors hover:border-neon/50"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span
                            aria-live="polite"
                            className="w-8 text-center text-sm font-semibold text-foreground"
                          >
                            {line.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQty(line.key, line.qty + 1)}
                            aria-label="Ajouter une unité"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 text-foreground transition-colors hover:border-neon/50"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-foreground">
                            {formatChf(line.lineTotalCents)}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {formatChf(line.unitPriceCents)} l&apos;unité
                          </p>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Footer total + commande */}
            <div className="border-t border-white/10 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total</span>
                <span className="text-xl font-bold text-foreground">
                  {formatChf(total)}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Livraison offerte incluse
              </p>
              {voucherEligible && (
                <p className="mt-2.5 flex items-start gap-2 rounded-lg border border-sapin/50 bg-sapin/20 px-3 py-2 text-[11px] font-medium leading-relaxed text-white">
                  <Gift className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Chèque Noël de 200&nbsp;CHF offert — bureaux &amp; cockpits,
                  envoyé par e-mail.
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  setCheckoutOpen(true);
                }}
                className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-neon px-6 py-3 text-sm font-semibold text-arena transition-colors hover:bg-neon-soft"
              >
                Passer commande
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
