"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Gift, Sparkles } from "lucide-react";
import { productsBySlug, sectionVariant, sections } from "@/data/products";
import { heroEvents, heroNews } from "@/data/content";
import { site } from "@/data/site";
import { ProductImage } from "./ProductImage";
import { ChristmasBaubles } from "./ChristmasBaubles";

export function Hero() {
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.05]);

  const vedette = sections[0];
  const variant = sectionVariant(vedette);
  const heroImage = variant?.image;
  const heroHex = variant?.hex ?? "#1D2B45";

  return (
    <section
      id="accueil"
      ref={ref}
      aria-label="Accueil — Façonnez le futur du jeu avec ElectroManiak"
      className="relative flex min-h-svh flex-col overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 62%, #F6F6F3 100%)",
      }}
    >
      {/* Halo néon très discret — le produit reste incrusté sur blanc */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 46% at 50% 42%, rgba(46,232,110,0.05) 0%, rgba(46,232,110,0) 70%)",
        }}
      />

      {/* Édition Noël — guirlande suspendue 3D (boules rouge/vert/pois blancs) */}
      <ChristmasBaubles />

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pt-[104px] sm:px-6 lg:pt-[112px]">
        {/* Grille 3 zones — même présentation mobile et desktop :
            repères éditoriaux → grande photo → titre + CTA */}
        <div className="grid flex-1 grid-cols-1 items-center gap-6 pb-10 pt-6 lg:grid-cols-[0.8fr_3fr_1.15fr] lg:gap-8 lg:pb-14">
          {/* Gauche — repères éditoriaux */}
          <div className="order-1 flex flex-col items-start justify-center lg:order-1">
            <div>
              <p className="mb-3 text-xs font-semibold tracking-[0.3em] text-neon-dark">
                /01
              </p>
              <p className="text-2xl font-light leading-snug text-arena/90 md:text-3xl">
                Collection
                <br />
                Gaming
                <br />
                &amp; E-sport
              </p>
              <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.22em] text-arena/50">
                Cockpits • Bureaux • Meubles
              </p>
              <p className="mt-2 text-xs italic text-neon-dark/80 lg:block">
                Collection haute gamme 2026
              </p>
            </div>
          </div>

          {/* Centre — grande photo détourée, scale lié au scroll uniquement */}
          <div className="order-2 lg:order-2">
            <motion.div style={{ scale }} className="w-full">
              <ProductImage
                src={heroImage}
                hex={heroHex}
                label={vedette.variantName}
                alt={`${productsBySlug[vedette.productSlug].name} — ${vedette.variantName}`}
                className="aspect-[1280/859] w-full"
              />
            </motion.div>
            <div className="mt-2 flex flex-col items-center gap-2">
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-arena/45">
                Défilez pour découvrir
              </p>
              <span
                aria-hidden="true"
                className="animate-scroll-line block h-12 w-px bg-gradient-to-b from-neon via-neon to-transparent"
              />
            </div>
          </div>

          {/* Droite — titre, sous-titre, CTA */}
          <div className="order-3 flex flex-col items-start justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-neon/40 bg-neon/10 px-3.5 py-1.5 text-[11px] font-medium tracking-wide text-neon-dark xmas:border-sapin/50 xmas:bg-sapin/10 xmas:text-sapin">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Collection gaming &amp; e-sport
            </span>
            <h1 className="mt-5 text-3xl font-semibold leading-[1.12] text-arena md:text-4xl xl:text-[2.7rem]">
              Façonnez le futur
              <br />
              avec <span className="text-neon-dark">ElectroManiak</span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-foreground/70 md:text-base">
              Cockpits gaming, bureaux e-sport à PC intégré et meubles
              gaming : une collection pensée pour l'immersion et la
              performance ultimes.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#vedette"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-neon px-6 py-3 text-sm font-semibold text-arena transition-colors hover:bg-neon-soft"
              >
                Découvrir la collection
              </a>
              <a
                href={site.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-whatsapp/50 px-6 py-3 text-sm font-semibold text-whatsapp-text transition-colors hover:bg-whatsapp/10"
              >
                Nous écrire sur WhatsApp
              </a>
            </div>
            {/* Chèque Noël — pill d'accroche (édition Noël uniquement) */}
            <a
              href="#cheque-noel"
              className="mt-4 hidden items-center gap-2 rounded-full border border-sapin/40 bg-sapin-soft/60 px-4 py-2 text-xs font-semibold text-sapin-dark transition-colors hover:border-sapin hover:bg-sapin-soft xmas:inline-flex"
            >
              <Gift className="h-4 w-4" aria-hidden="true" />
              Chèque Noël de 200 CHF offert — bureaux &amp; cockpits
            </a>
          </div>
        </div>

        {/* Bandeau bas — événements + actualité */}
        <div className="border-t border-arena/10 py-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1fr_1.4fr]">
            {heroEvents.map((ev) => (
              <div key={ev.title} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-neon"
                />
                <div>
                  <p className="text-xs font-semibold text-neon-dark">
                    {ev.title} · {ev.date}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-foreground/60">
                    {ev.text}
                  </p>
                </div>
              </div>
            ))}
            <a
              href={heroNews.href}
              className="group flex items-start gap-3 md:border-l md:border-arena/10 md:pl-6"
            >
              <span className="mt-0.5 inline-flex shrink-0 items-center rounded-md bg-crimson px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                {heroNews.badge}
              </span>
              <p className="text-xs leading-relaxed text-arena/75 transition-colors group-hover:text-arena">
                {heroNews.text}{" "}
                <span className="font-semibold text-neon-dark underline underline-offset-4">
                  Découvrir
                </span>
              </p>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
