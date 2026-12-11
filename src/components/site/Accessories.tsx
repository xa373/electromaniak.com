"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { accessories } from "@/data/products";
import type { Product } from "@/data/products";
import { formatChf, discountPercent } from "@/lib/format";
import { useCart } from "@/store/cart";
import { useUi } from "@/store/ui";
import { useMounted } from "@/hooks/use-mounted";
import { useTilt3D } from "@/hooks/use-tilt-3d";
import { ProductImage } from "./ProductImage";
import { Reveal } from "./Reveal";

/** Carte accessoire : photo, flèches de défilement, prix, ajout rapide. */
function AccessoryCard({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  const openProduct = useUi((s) => s.openProduct);
  const mounted = useMounted();
  // Tilt 3D « spotlight » — la carte s'incline vers le pointeur + reflet
  const tiltRef = useTilt3D<HTMLArticleElement>(6);

  const variant = product.variants[0];
  const gallery = [variant?.image, ...product.images].filter(
    (g): g is string => Boolean(g)
  );
  const [photoIndex, setPhotoIndex] = useState(0);
  const hasPager = gallery.length > 1;
  const photo = gallery.length ? gallery[photoIndex % gallery.length] : undefined;
  const discount = discountPercent(product.priceCents, product.compareAtCents);

  const handleAdd = () => {
    add(product.slug, variant.name, 1);
    toast.success(`${product.name} ajouté au panier`, {
      description: `${formatChf(product.priceCents)} — ${variant.name}`,
    });
  };

  return (
    <article
      ref={tiltRef}
      className="glass-card tilt-host group relative flex h-full flex-col overflow-hidden"
    >
      {/* Photo + flèches (comme les sections produit) */}
      <div className="relative">
        <ProductImage
          key={photo}
          src={photo}
          hex={variant?.hex}
          label={product.name}
          alt={`${product.name} (photo ${photoIndex + 1}/${gallery.length || 1})`}
          size="md"
          className="h-52 w-full bg-white"
        />
        {hasPager && (
          <>
            <button
              type="button"
              aria-label="Photo précédente"
              onClick={() =>
                setPhotoIndex((i) => (i - 1 + gallery.length) % gallery.length)
              }
              className="absolute left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-arena/10 bg-white/90 text-arena shadow-sm transition-colors hover:border-neon hover:text-neon-dark"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Photo suivante"
              onClick={() => setPhotoIndex((i) => (i + 1) % gallery.length)}
              className="absolute right-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-arena/10 bg-white/90 text-arena shadow-sm transition-colors hover:border-neon hover:text-neon-dark"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <div
              role="tablist"
              aria-label="Choisir la photo"
              className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 gap-1.5"
            >
              {gallery.map((g, i) => (
                <button
                  key={g}
                  type="button"
                  role="tab"
                  aria-selected={i === photoIndex}
                  aria-label={`Photo ${i + 1}`}
                  onClick={() => setPhotoIndex(i)}
                  className={`h-2 rounded-full transition-all ${
                    i === photoIndex
                      ? "w-6 bg-neon"
                      : "w-2 bg-white/25 hover:bg-neon/70"
                  }`}
                />
              ))}
            </div>
          </>
        )}
        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-neon-dark to-neon px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
            {product.badge}
          </span>
        )}
        {discount && (
          <span className="absolute right-3 top-3 rounded-full bg-arena px-2.5 py-1 text-[10px] font-bold text-neon">
            {discount}
          </span>
        )}
      </div>

      {/* Contenu */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-sm font-semibold leading-snug text-foreground">
          {product.name}
        </h3>
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-foreground/55">
          {product.shortDescription}
        </p>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-bold text-neon">
            {formatChf(product.priceCents)}
          </span>
          {product.compareAtCents && (
            <span className="text-sm text-foreground/40 line-through">
              {formatChf(product.compareAtCents)}
            </span>
          )}
        </div>

        {mounted && product.stock <= 20 && (
          <p className="mt-1 text-[11px] font-medium text-foreground/50">
            {product.stock} en stock — expédié sous 48 h
          </p>
        )}

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Ajouter ${product.name} au panier`}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-neon px-4 py-2.5 text-sm font-semibold text-arena transition-colors hover:bg-neon-soft"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            Ajouter
          </button>
          <button
            type="button"
            onClick={() => openProduct(product.slug)}
            aria-label={`Voir la fiche ${product.name}`}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/25 px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-neon hover:text-neon"
          >
            Fiche
          </button>
        </div>
      </div>

      {/* Reflet du tilt 3D — suit le pointeur, invisible au repos */}
      <span
        aria-hidden="true"
        className="tilt-glare pointer-events-none absolute inset-0 rounded-[inherit]"
      />
    </article>
  );
}

/**
 * S8 — Accessoires (#accessoires) : écrans, souris, claviers,
 * casques, tablettes — sélection cohérente pour compléter le setup.
 * 100 % piloté par src/data/products.ts (accessoires).
 */
export function Accessories() {
  return (
    <section
      id="accessoires"
      aria-label="Accessoires gaming"
      className="py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* En-tête */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neon">
            /08 — Accessoires
          </p>
          <h2 className="mt-3 text-3xl font-bold text-foreground md:text-4xl">
            Complétez votre station
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-foreground/60 md:text-base">
            Écrans incurvés et ultrawide, souris e-sport, claviers mécaniques,
            casques et tablettes : une sélection testée par notre équipe,
            cohérente avec vos cockpits et bureaux, livrée à votre porte.
          </p>
        </div>

        {/* Grille accessoires — révélation une fois, stagger par colonne
            (modulo 3) ; h-full conserve l'égalité des hauteurs de cartes. */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {accessories.map((p, i) => (
            <Reveal key={p.slug} className="h-full" delay={(i % 3) * 0.07}>
              <AccessoryCard product={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
