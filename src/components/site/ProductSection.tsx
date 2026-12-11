"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { productsBySlug, sectionVariant, themes } from "@/data/products";
import type { SectionConfig } from "@/data/products";
import { ProductImage } from "./ProductImage";
import { PriceBlock } from "./PriceBlock";
import { ParallaxFigure } from "./ParallaxFigure";

/**
 * S2–S9 — Section produit plein écran, réutilisable et 100 % pilotée par
 * src/data/products.ts (une section par variante photographiée).
 *
 * Colonne texte : rendu STATIQUE — tout le texte s'affiche d'un coup,
 * sans effet machine à écrire ni révélation progressive.
 * Bloc prix : toujours visible.
 */
export function ProductSection({ section }: { section: SectionConfig }) {
  const theme = themes[section.theme];
  const product = productsBySlug[section.productSlug];

  const variant = sectionVariant(section);
  const hex = variant?.hex ?? "#E8323C";

  /** Galerie visible directement dans la section (sans ouvrir la fiche) :
   *  photo de la variante + galerie additionnelle du produit. */
  const gallery = useMemo(() => {
    const g: string[] = [];
    if (variant?.image) g.push(variant.image);
    for (const img of product.images ?? []) {
      if (img && !g.includes(img)) g.push(img);
    }
    return g;
  }, [product, variant]);

  const [photoIndex, setPhotoIndex] = useState(0);
  const hasPager = gallery.length > 1;
  const photo = gallery.length ? gallery[photoIndex % gallery.length] : undefined;
  const goPrev = () =>
    setPhotoIndex((i) => (i - 1 + gallery.length) % gallery.length);
  const goNext = () => setPhotoIndex((i) => (i + 1) % gallery.length);

  // Puces features — dégradé « rouge cadeau » (identique quel que soit le tone,
  // tous les thèmes products.ts sont désormais dark)
  const bulletGradient = theme.dark
    ? "bg-gradient-to-r from-[#F0585F] via-[#C02833] via-60% to-[#8E1521]"
    : "bg-gradient-to-r from-[#F0585F] via-[#C02833] via-60% to-[#8E1521]";

  return (
    <section
      id={section.id}
      aria-label={`${section.kicker} — ${product.name}`}
      className="relative flex min-h-svh items-center overflow-hidden"
      style={{ background: theme.bg }}
    >
      {/* Voile vignette éventuel (aucun thème clair ne l'utilise plus) */}
      {theme.vignette && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: theme.vignette }}
        />
      )}

      {/* Lignes verticales décoratives — le produit est incrusté dans la grille */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/4 hidden border-l border-white/[0.06] lg:block" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-2/4 hidden border-l border-white/[0.06] lg:block" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3/4 hidden border-l border-white/[0.06] lg:block" />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div
          className={`grid grid-cols-1 gap-4 pb-24 pt-10 lg:gap-12 lg:pb-16 ${
            section.reversed ? "lg:grid-cols-[1fr_1.08fr]" : "lg:grid-cols-[1.08fr_1fr]"
          }`}
        >
          {/* ——— Colonne photo ——— */}
          <div
            className={`relative flex flex-col ${
              section.reversed ? "lg:order-2" : "lg:order-1"
            }`}
          >
            {/* Numéro fantôme géant — coin EXTÉRIEUR (jamais sur le texte) */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute -top-8 z-0 select-none text-[7rem] font-light leading-none md:text-[10rem] lg:text-[13rem] ${
                section.reversed ? "-right-2 lg:-right-6" : "-left-2 lg:-left-6"
              }`}
              style={{ color: theme.ghost }}
            >
              {section.number}
            </span>

            <div className="relative z-10 flex flex-1 items-center pt-10 lg:pt-0">
              <motion.div
                key={`${section.id}-${photoIndex}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="relative w-full"
              >
                {/* Parallaxe douce de la photo (y ±34px, rotateX ±3°)
                    — couche la plus interne : le fade du dessus reste
                    sur son nœud, la photo vit à sa vitesse propre dans
                    les 6 sections (depth par défaut = 1). */}
                <ParallaxFigure alt={`${product.name} — ${section.variantName}`}>
                  <ProductImage
                    src={photo}
                    hex={hex}
                    label={section.variantName}
                    alt={`${product.name} — ${section.variantName} · ${section.caption} (photo ${photoIndex + 1}/${gallery.length || 1})`}
                    className="h-[48svh] w-full lg:h-[62svh]"
                  />
                </ParallaxFigure>

                {/* Flèches de défilement — visibles dès 2 photos,
                    sans ouvrir la fiche produit */}
                {hasPager && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Photo précédente"
                      className="absolute left-1 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-arena/10 bg-white/90 text-arena shadow-sm backdrop-blur transition-all hover:border-neon hover:text-neon-dark focus-visible:outline-neon sm:left-2"
                    >
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Photo suivante"
                      className="absolute right-1 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-arena/10 bg-white/90 text-arena shadow-sm backdrop-blur transition-all hover:border-neon hover:text-neon-dark focus-visible:outline-neon sm:right-2"
                    >
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>

                    {/* Points d'index des photos */}
                    <div
                      role="tablist"
                      aria-label="Choisir la photo"
                      className="absolute bottom-1 left-1/2 z-20 flex -translate-x-1/2 gap-1.5"
                    >
                      {gallery.map((g, i) => (
                        <button
                          key={g}
                          type="button"
                          role="tab"
                          aria-selected={i === photoIndex}
                          aria-label={`Photo ${i + 1}`}
                          onClick={() => setPhotoIndex(i)}
                          className={`h-2 rounded-full transition-all focus-visible:outline-neon ${
                            i === photoIndex
                              ? "w-6 bg-neon"
                              : "w-2 bg-white/25 hover:bg-neon/70"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </motion.div>
            </div>

            {/* Légende centrée avec traits néon + compteur photo */}
            <div className="relative z-10 mt-3 flex items-center justify-center gap-4 pb-2">
              <span
                aria-hidden="true"
                className="h-px w-10"
                style={{ background: theme.trait }}
              />
              <p
                className="text-[11px] font-medium uppercase tracking-[0.18em]"
                style={{ color: theme.body }}
              >
                {section.caption}
                {hasPager && (
                  <span className="ml-2 font-semibold text-neon">
                    {photoIndex + 1}/{gallery.length}
                  </span>
                )}
              </p>
              <span
                aria-hidden="true"
                className="h-px w-10"
                style={{ background: theme.trait }}
              />
            </div>
          </div>

          {/* ——— Colonne texte (rendu statique, affichage d'un coup) ——— */}
          <div
            className={`flex flex-col justify-center ${
              section.reversed ? "lg:order-1" : "lg:order-2"
            }`}
          >
            <p
              className="text-xs font-semibold uppercase tracking-[0.26em]"
              style={{ color: theme.kicker }}
            >
              {`/${section.number} — ${section.kicker}`}
            </p>

            <h2
              className="mt-4 text-3xl font-bold leading-tight md:text-4xl lg:text-[2.6rem]"
              style={{ color: theme.title }}
            >
              {section.title}
            </h2>

            <p
              className="mt-5 max-w-xl text-sm leading-relaxed md:text-base"
              style={{ color: theme.body }}
            >
              {section.paragraph}
            </p>

            <ul className="mt-6 max-w-xl space-y-3">
              {section.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-3 text-sm leading-relaxed md:text-[0.95rem]"
                  style={{ color: theme.body }}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-2 h-1.5 w-5 shrink-0 rounded-full ${bulletGradient}`}
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            {/* Bloc prix — toujours visible */}
            <div className="mt-8">
              <PriceBlock
                product={product}
                variantName={section.variantName}
                tone={theme.dark ? "dark" : "light"}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
