"use client";

import { useMemo, useState } from "react";
import { BadgeCheck, Check, Minus, Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { productsBySlug } from "@/data/products";
import { site } from "@/data/site";
import { formatChf } from "@/lib/format";
import { useCart } from "@/store/cart";
import { useUi } from "@/store/ui";
import { toast } from "sonner";
import { ProductImage } from "./ProductImage";
import { PriceBlock } from "./PriceBlock";
import { WhatsAppGlyph } from "./Footer";

const BADGE_LABELS: Record<string, string> = {
  nouveau: "Nouveau",
  promo: "Promo",
  edition: "Édition",
  bestseller: "Bestseller",
};

/**
 * Fiche produit — Dialog 2 colonnes : galerie sur bg-steel + miniatures,
 * pastilles de finition 36px, bloc prix simple,
 * description longue, caractéristiques à coches or, specs en dl, stock,
 * sélecteur quantité (max 9), « Ajouter au panier », bouton WhatsApp.
 */
export function ProductDialog() {
  const slug = useUi((s) => s.productSlug);
  const openProduct = useUi((s) => s.openProduct);
  const add = useCart((s) => s.add);

  const product = slug ? productsBySlug[slug] : undefined;

  const [variantName, setVariantName] = useState("");
  const [qty, setQty] = useState(1);
  const [imageIdx, setImageIdx] = useState(0);
  const [prevSlug, setPrevSlug] = useState<string | null>(null);

  // Réinitialisation quand le produit ouvert change — ajustement pendant
  // le rendu (pattern React recommandé, sans effet).
  if (product && slug !== prevSlug) {
    setPrevSlug(slug);
    setVariantName(product.variants[0]?.name ?? "");
    setQty(1);
    setImageIdx(0);
  }

  const gallery = useMemo(() => {
    if (!product) return [] as string[];
    const variant = product.variants.find((v) => v.name === variantName);
    const imgs: string[] = [];
    if (variant?.image) imgs.push(variant.image);
    imgs.push(...product.images);
    return imgs;
  }, [product, variantName]);

  if (!product) {
    return (
      <Dialog open={false} onOpenChange={() => undefined}>
        <DialogContent className="hidden" aria-hidden="true" />
      </Dialog>
    );
  }

  const open = Boolean(slug);
  const currentImage = gallery[imageIdx];

  const handleAdd = () => {
    add(product.slug, variantName, qty);
    toast.success("Ajouté au panier", {
      description: `${qty} × ${product.name} — ${variantName}`,
    });
  };

  const whatsappUrl = `${site.whatsappOrderUrl} ${product.name} — ${variantName} × ${qty}`;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && openProduct(null)}>
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[92vh] overflow-hidden rounded-2xl border-neon/25 bg-card p-0 sm:max-w-4xl"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>
            {product.name} — {variantName}
          </DialogTitle>
        </DialogHeader>

        <div className="grid max-h-[92vh] grid-cols-1 overflow-y-auto md:grid-cols-2 md:overflow-hidden">
          {/* Galerie — fond ivoire, sans cadre ni ombre */}
          <div className="flex flex-col bg-steel p-4 md:pr-6">
            <ProductImage
              key={currentImage ?? `${product.slug}-${variantName}`}
              src={currentImage ?? product.variants.find((v) => v.name === variantName)?.image}
              hex={product.variants.find((v) => v.name === variantName)?.hex}
              label={product.name}
              alt={`${product.name} — ${variantName}`}
              className="min-h-[260px] w-full flex-1 rounded-xl"
            />
            {gallery.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {gallery.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setImageIdx(i)}
                    aria-label={`Voir la photo ${i + 1}`}
                    aria-current={i === imageIdx}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                      i === imageIdx ? "border-neon" : "border-transparent hover:border-neon/40"
                    }`}
                  >
                    <ProductImage
                      src={img}
                      hex={product.variants[0]?.hex}
                      label={product.name}
                      alt=""
                      size="sm"
                      className="h-full w-full bg-steel"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Infos produit */}
          <div className="flex flex-col gap-5 p-6 md:max-h-[92vh] md:overflow-y-auto md:pl-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {product.badge && (
                  <span className="rounded-full bg-neon/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-neon">
                    {BADGE_LABELS[product.badge]}
                  </span>
                )}
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  {product.category === "cockpits"
                    ? "Cockpits gaming"
                    : product.category === "bureaux"
                      ? "Bureaux e-sport"
                      : "Meubles gaming"}
                </span>
              </div>
              <h2 className="mt-2 text-2xl font-bold leading-tight text-foreground md:text-3xl">
                {product.name}
              </h2>
            </div>

            {/* Finitions — pastilles 36px */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Finition
              </p>
              <div className="mt-2 flex flex-wrap gap-2.5">
                {product.variants.map((v) => {
                  const active = v.name === variantName;
                  return (
                    <button
                      key={v.name}
                      type="button"
                      onClick={() => {
                        setVariantName(v.name);
                        setImageIdx(0);
                      }}
                      aria-label={`Finition ${v.name}`}
                      aria-pressed={active}
                      title={v.name}
                      className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all ${
                        active
                          ? "border-neon ring-2 ring-neon/30"
                          : "border-white/20 hover:border-neon/50"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-6 w-6 rounded-full border border-black/10"
                        style={{ background: v.hex }}
                      />
                    </button>
                  );
                })}
                <span className="ml-1 self-center text-sm text-muted-foreground">
                  {variantName}
                </span>
              </div>
            </div>

            {/* Prix (sans bouton Détails ici) */}
            <PriceBlock
              product={product}
              variantName={variantName}
              tone="dark"
              showSeoDef={false}
              showDetailsButton={false}
              qty={qty}
            />

            {/* Stock + quantité */}
            <div className="flex flex-wrap items-center gap-4">
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    product.stock > 0 ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                />
                {product.stock > 0
                  ? `En stock (${product.stock}) — expédition 2 à 4 semaines`
                  : "Sur commande — 2 à 4 semaines"}
              </p>
              <div className="flex items-center gap-1" aria-label="Sélecteur de quantité">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Retirer une unité"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 text-foreground transition-colors hover:border-neon/50"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span aria-live="polite" className="w-9 text-center text-sm font-semibold text-foreground">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(9, q + 1))}
                  aria-label="Ajouter une unité"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 text-foreground transition-colors hover:border-neon/50"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Description longue */}
            <p className="text-sm leading-relaxed text-foreground/70">
              {product.description}
            </p>

            {/* Caractéristiques à coches or */}
            <ul className="space-y-2">
              {product.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-foreground/75">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-neon" aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>

            {/* Specs en dl */}
            <dl className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10">
              {product.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-center justify-between gap-4 px-4 py-2.5 text-sm"
                >
                  <dt className="text-muted-foreground">{spec.label}</dt>
                  <dd className="text-right font-medium text-foreground">{spec.value}</dd>
                </div>
              ))}
            </dl>

            {/* Actions */}
            <div className="flex flex-col gap-3 pb-2 sm:flex-row">
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-neon px-6 py-3 text-sm font-semibold text-arena transition-colors hover:bg-neon-soft"
              >
                Ajouter au panier
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-whatsapp/50 px-6 py-3 text-sm font-semibold text-whatsapp-light transition-colors hover:bg-whatsapp/10"
              >
                <WhatsAppGlyph className="h-4 w-4" />
                Commander par WhatsApp
              </a>
            </div>

            <p className="flex items-center gap-2 pb-4 text-xs text-muted-foreground">
              <BadgeCheck className="h-4 w-4 text-neon" aria-hidden="true" />
              Garantie fournisseur · Retours 30 jours · Livraison à la porte en 1 à 2 semaines
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
