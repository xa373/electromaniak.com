"use client";

import { Truck } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/data/products";
import { formatChf, discountPercent } from "@/lib/format";
import { useCart } from "@/store/cart";
import { useUi } from "@/store/ui";

/**
 * Bloc prix simple — partagé entre les sections produit (S2–S9)
 * et la fiche produit (Dialog). Aucune logique de prix en dur ici :
 * tout vient du fichier de données.
 */
export function PriceBlock({
  product,
  variantName,
  tone = "dark",
  showSeoDef = true,
  showDetailsButton = true,
  qty = 1,
  className = "",
}: {
  product: Product;
  variantName: string;
  tone?: "dark" | "light";
  showSeoDef?: boolean;
  showDetailsButton?: boolean;
  qty?: number;
  className?: string;
}) {
  const add = useCart((s) => s.add);
  const openProduct = useUi((s) => s.openProduct);

  const isDark = tone === "dark";
  const priceColor = isDark ? "text-neon-soft" : "text-neon-dark";
  const compareColor = isDark ? "text-white/40" : "text-foreground/40";
  const defColor = isDark ? "text-white/60" : "text-foreground/60";
  const subColor = isDark ? "text-white/55" : "text-foreground/55";
  const outlineBtn = isDark
    ? "border-white/25 text-white hover:border-neon/60 hover:text-neon-soft"
    : "border-arena/25 text-arena hover:border-neon/60 hover:text-neon-dark";

  const discount = discountPercent(product.priceCents, product.compareAtCents);

  const handleAdd = () => {
    add(product.slug, variantName, qty);
    toast.success(`${product.name} — ${variantName} ajouté au panier`, {
      description: `${qty} × ${formatChf(product.priceCents)}`,
    });
  };

  return (
    <div className={className}>
      {showSeoDef && (
        <p className={`mb-4 text-sm italic leading-relaxed ${defColor}`}>
          {product.shortDescription}
        </p>
      )}

      {/* Prix — « prix-cadeau » : écrin rouge + ruban d'or sous l'édition Noël */}
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span
          className={`gift-price text-3xl font-semibold md:text-4xl ${priceColor}`}
        >
          {formatChf(product.priceCents)}
        </span>
        {product.compareAtCents && (
          <>
            <span className={`text-lg line-through ${compareColor}`}>
              {formatChf(product.compareAtCents)}
            </span>
            {discount && (
              <span className="rounded-full bg-gradient-to-r from-neon-dark to-neon px-2.5 py-0.5 text-xs font-semibold text-white">
                {discount}
              </span>
            )}
          </>
        )}
        <span className={`text-sm ${subColor}`}>l&apos;unité</span>
      </div>

      {/* Livraison */}
      <p className={`mt-5 flex items-center gap-2 text-sm ${subColor}`}>
        <Truck className="h-4 w-4 text-neon" aria-hidden="true" />
        Livraison à la porte · 1 à 2 semaines
      </p>

      {/* Actions */}
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleAdd}
          className="min-h-[44px] rounded-xl bg-neon px-6 py-3 text-sm font-semibold text-arena transition-colors hover:bg-neon-soft"
        >
          Ajouter au panier
        </button>
        {showDetailsButton && (
          <button
            type="button"
            onClick={() => openProduct(product.slug)}
            className={`min-h-[44px] rounded-xl border bg-transparent px-6 py-3 text-sm font-semibold transition-colors ${outlineBtn}`}
          >
            Détails
          </button>
        )}
      </div>
    </div>
  );
}
