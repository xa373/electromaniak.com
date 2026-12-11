"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Armchair, ArrowRight, Monitor, Sofa, Zap } from "lucide-react";
import { productsBySlug } from "@/data/products";
import { heroEvents, heroNews } from "@/data/content";
import { site } from "@/data/site";
import { ChristmasBaubles } from "@/components/site/ChristmasBaubles";
import { usePointerParallax } from "@/hooks/use-pointer-parallax";

/**
 * S1 — Héros « Luxury Gaming Retail » en 2.5D.
 *
 * MOBILE : reproduction fidèle de la maquette officielle
 * (logo/entête incrusté, « Cockpit Gaming / IMPERATOR », colonne
 * Christmas Edition | Collection Gaming & E-sport, 3 arguments à
 * puces rouges, produit détouré flottant, rail de 3 vignettes
 * blanches, prix 6'990 CHF -16% barré 8'290 CHF, CTA blanc pleine
 * largeur, points de carrousel) — sur la scène Noël fournie
 * (tapis rouge, sapin, montagnes, lanternes).
 *
 * DESKTOP : vitrine photographiée du pack 2026 (produit + socle DANS
 * la photographie, aucun doublon HTML) + reflets de vitre.
 *
 * PROFONDEUR : chaque plan porte un [data-depth] (parallaxe pointeur,
 * desktop) ET une vitesse de scroll propre (yBg / yMid / yFront) —
 * l'arrière-plan glisse lentement, le contenu se décole. Les calques
 * débordent légèrement des bords et sont COUPÉS par overflow-hidden :
 * l'arrière-plan s'arrête exactement à la bordure, jamais au-delà.
 */

/** 699000 → "6'990" (séparateur suisse). */
function chf(cents: number): string {
  return (cents / 100)
    .toFixed(0)
    .replace(/\B(?=(\d{3})+(?!\d))/g, "'");
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* ——— Données commerciales du héros (catalogue serveur, jamais le client) ——— */

const HERO_PRODUCT = productsBySlug["cockpit-cluvens-imperator"];
const HERO_PRICE = chf(HERO_PRODUCT.priceCents);
const HERO_COMPARE = HERO_PRODUCT.compareAtCents
  ? chf(HERO_PRODUCT.compareAtCents)
  : null;
const HERO_DISCOUNT = HERO_PRODUCT.compareAtCents
  ? Math.round((1 - HERO_PRODUCT.priceCents / HERO_PRODUCT.compareAtCents) * 100)
  : null;

const HERO_THUMBS = [
  {
    src: "/images/gaming/cockpit-cluvens-imperator/01.jpg",
    alt: "Cockpit IMPERATOR vue de face — triple écran et clavier RVB",
  },
  {
    src: "/images/gaming/cockpit-cluvens-imperator/02.jpg",
    alt: "Cockpit IMPERATOR vue de profil — arceau et LED",
  },
  {
    src: "/images/gaming/cockpit-cluvens-imperator/04.jpg",
    alt: "Cockpit IMPERATOR vue arrière — PC intégré",
  },
] as const;

const HERO_FEATURES = [
  { icon: Monitor, label: "Triple écran immersif" },
  { icon: Armchair, label: "Confort longue session" },
  { icon: Zap, label: "Performance & design premium" },
] as const;

/* ——— Contenu commercial desktop (inchangé, validé) ——— */

function CollectionList({ className = "" }: { className?: string }) {
  const items = [
    { icon: Armchair, label: "Cockpits high-tech" },
    { icon: Sofa, label: "Bureaux gaming" },
    { icon: Monitor, label: "Écrans & périphériques" },
  ];
  return (
    <ul className={`space-y-2 ${className}`}>
      {items.map((item) => (
        <li key={item.label}>
          <a
            href="#boutique"
            className="group inline-flex items-center gap-2.5 text-white/85 transition-colors hover:text-white"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/25 bg-white/5 transition-colors group-hover:border-white/50">
              <item.icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-xs font-medium md:text-[13px]">
              {item.label}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/* ——— Stage desktop (vitrine du pack 2026) ——— */

interface DesktopStageProps {
  yBg?: MotionValue<number>;
  yFront?: MotionValue<number>;
}

function DesktopStage({ yBg, yFront }: DesktopStageProps) {
  return (
    <div className="vitrine-stage relative hidden aspect-[1920/960] w-full md:block">
      {/* Plan 0 — vitrine de Noël photographiée. Le wrapper déborde de
          3,5 % : la parallaxe ne découvre JAMAIS les bords, et
          l'overflow-hidden de la section coupe l'arrière-plan à la
          bordure exacte. */}
      <motion.div className="absolute inset-[-3.5%]" style={{ y: yBg }}>
        <div data-depth="5" className="relative h-full w-full">
          <Image
            src="/images/hero/vitrine-noel.webp"
            alt=""
            aria-hidden="true"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
      </motion.div>

      {/* Guirlande 3D — pendue au bord HAUT de la vitrine, au-dessus de la
          photographie (plan 0, enseigne comprise) mais SOUS les reflets de
          vitre, la vignette, le grain et le contenu commercial (plan 3) :
          elle ne couvre jamais le H1, les prix ni les CTA. mobile={false} :
          ce stage est déjà `hidden md:block` — la maquette mobile officielle,
          dense, ne reçoit pas la guirlande. Décor pur : pointer-events-none. */}
      <ChristmasBaubles mobile={false} />

      {/* Plan 2 — reflets de vitre */}
      <motion.div className="absolute inset-0" style={{ y: yFront }}>
        <div aria-hidden="true" className="vitrine-glass absolute inset-0" data-depth="9" />
      </motion.div>

      {/* Finitions — vignette de vitrine (coins assombris) + grain studio */}
      <div aria-hidden="true" className="vitrine-vignette absolute inset-0" />
      <div aria-hidden="true" className="vitrine-grain absolute inset-0" />

      {/* Plan 3 — contenu commercial (se décole du fond au scroll) */}
      <motion.div className="absolute inset-0" style={{ y: yFront }}>
        <div className="absolute left-[9%] top-[27%] w-[19.5%]" data-depth="2.5">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
            className="drop-shadow-[0_2px_14px_rgba(0,0,0,0.55)]"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-white/90 md:text-[11px]">
              Collection
            </p>
            <h1 className="mt-2 text-2xl font-bold leading-[1.08] text-white lg:text-3xl xl:text-4xl">
              Gaming
              <br />
              &amp; E-sport
              <span className="sr-only">
                {" "}
                — collection officielle ElectroManiak Gaming
              </span>
            </h1>
            <CollectionList className="mt-4 hidden lg:block" />
            <p className="mt-4 inline-flex items-center rounded-full bg-[#B81024] px-3.5 py-1.5 text-[11px] font-semibold italic text-white shadow-[0_8px_22px_-8px_rgba(184,16,36,0.6)] md:text-xs">
              Collection haute gamme 2026
            </p>
            <div className="mt-4 hidden flex-wrap gap-2.5 lg:flex">
              <a
                href="#vedette"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#101114] shadow-lg transition-colors hover:bg-[#F4F3F0] md:text-sm"
              >
                Découvrir l&apos;IMPERATOR
              </a>
              <a
                href={site.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-white/40 bg-[#0B0C0F]/30 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10 md:text-sm"
              >
                WhatsApp
              </a>
            </div>
          </motion.div>
        </div>
        <div
          className="absolute left-[61%] top-[27%] hidden w-[15%] lg:block xl:w-[14.5%]"
          data-depth="2.5"
        >
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.42, ease: EASE }}
            className="drop-shadow-[0_2px_14px_rgba(0,0,0,0.6)]"
          >
            <p className="text-xs font-medium leading-snug text-white/95 md:text-sm">
              Cockpit Gaming
            </p>
            <p className="text-lg font-extrabold uppercase tracking-[0.08em] text-white md:text-xl lg:text-2xl">
              Imperator
            </p>
            <div className="mt-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-baseline rounded-xl bg-[#B81024] px-3.5 py-2 text-xl font-extrabold tracking-tight text-white shadow-[0_10px_28px_-8px_rgba(184,16,36,0.65)] md:px-4 md:text-2xl">
                  {HERO_PRICE}&nbsp;CHF
                </span>
                {HERO_DISCOUNT !== null && (
                  <span className="rounded-lg bg-[#B81024]/90 px-2.5 py-1.5 text-sm font-bold text-white">
                    -{HERO_DISCOUNT}%
                  </span>
                )}
                {HERO_COMPARE && (
                  <span className="text-sm font-medium text-white/60 line-through md:text-base">
                    {HERO_COMPARE}&nbsp;CHF
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

/* ——— Stage mobile : reproduction exacte de la maquette ——— */

interface MobileStageProps {
  yBg?: MotionValue<number>;
  yMid?: MotionValue<number>;
  yFront?: MotionValue<number>;
}

function MobileStage({ yBg, yMid, yFront }: MobileStageProps) {
  return (
    <div
      className="vitrine-stage relative w-full overflow-hidden md:hidden"
      style={{ height: "min(178vw, 900px)" }}
    >
      {/* Plan 0 — scène Noël fournie (tapis rouge, sapin, montagnes).
          Débordement 4 % : l'arrière-plan est coupé NET à la bordure. */}
      <motion.div className="absolute inset-[-4%]" style={{ y: yBg }}>
        <div data-depth="4" className="relative h-full w-full">
          <Image
            src="/images/hero/scene-tapis-rouge.webp"
            alt=""
            aria-hidden="true"
            fill
            priority
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: "30% 42%" }}
          />
        </div>
      </motion.div>

      {/* Voiles de lisibilité — haut (entête) + bas (prix/CTA) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,8,11,0.62)_0%,rgba(7,8,11,0.18)_22%,rgba(7,8,11,0)_44%,rgba(7,8,11,0)_58%,rgba(7,8,11,0.78)_82%,rgba(7,8,11,0.94)_100%)]"
      />

      {/* Plan 1 — produit détouré IMPERATOR, flotte au-dessus du tapis */}
      <motion.div
        className="absolute left-[5%] top-[37.5%] z-[1] w-[70%]"
        style={{ y: yMid }}
      >
        <div data-depth="7" className="relative">
          {/* Ombre de contact au sol — ancre le produit dans la scène */}
          <div
            aria-hidden="true"
            className="vitrine-contact-shadow absolute -bottom-3 left-[8%] h-[9%] w-[84%]"
          />
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, delay: 0.35, ease: EASE }}
          >
            <div className="hero-float drop-shadow-[0_26px_48px_rgba(0,0,0,0.6)]">
              <Image
                src="/images/hero/imperator-cutout.webp"
                alt="Cockpit gaming IMPERATOR — Christmas Edition, triple écran et LED bleues"
                width={742}
                height={923}
                priority
                sizes="(min-width: 768px) 0px, 72vw"
                className="w-full"
              />
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Plan 2 — rail de 3 vignettes blanches (bord droit, comme la maquette) */}
      <div
        className="absolute right-3 top-[46%] z-[2] flex w-[19%] max-w-[92px] flex-col gap-2.5"
        data-depth="3"
      >
        {HERO_THUMBS.map((t, i) => (
          <motion.span
            key={t.src}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.55 + i * 0.12, ease: EASE }}
            className="block overflow-hidden rounded-xl border-2 border-white/85 bg-white shadow-[0_10px_24px_-8px_rgba(0,0,0,0.65)]"
          >
            <Image
              src={t.src}
              alt={t.alt}
              width={210}
              height={158}
              sizes="20vw"
              className="aspect-[4/3] h-full w-full object-cover"
            />
          </motion.span>
        ))}
      </div>

      {/* Plan 3 — contenu commercial (structure exacte de la maquette) */}
      <motion.div
        className="absolute inset-0 z-10 flex flex-col px-5 pb-5 pt-[4.6rem]"
        style={{ y: yFront }}
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.22, ease: EASE }}
          className="flex flex-1 flex-col"
        >
          {/* Univers — équivalent réel de la barre « E-Bikes | Bikes | Accessories » */}
          <nav
            aria-label="Univers ElectroManiak"
            className="mx-auto flex items-center gap-2.5 text-[12.5px] font-semibold text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]"
          >
            <a href="#vedette" className="transition-colors hover:text-white">
              Cockpits
            </a>
            <span aria-hidden="true" className="text-white/40">
              |
            </span>
            <a href="#bureau-rgb" className="transition-colors hover:text-white">
              Bureaux
            </a>
            <span aria-hidden="true" className="text-white/40">
              |
            </span>
            <a href="#accessoires" className="transition-colors hover:text-white">
              Accessoires
            </a>
          </nav>

          {/* Titre — « Cockpit Gaming / IMPERATOR » avec T rouge */}
          <div className="mt-3.5 text-center">
            <p className="text-[23px] font-semibold italic leading-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] sm:text-[26px]">
              Cockpit Gaming
            </p>
            <h1 className="mt-0.5 text-[46px] font-black italic leading-[1.02] tracking-[-0.01em] text-white [text-shadow:0_3px_18px_rgba(0,0,0,0.6)] sm:text-[52px]">
              IMPERA
              <span className="text-[#E8323C]">T</span>
              OR
              <span className="sr-only">
                {" "}
                — Cockpit Gaming Imperator, Christmas Edition ElectroManiak
              </span>
            </h1>
          </div>

          {/* Christmas Edition | Collection Gaming & E-sport */}
          <div className="mx-auto mt-3.5 flex w-full max-w-[350px] items-start justify-between gap-4">
            <div className="shrink-0">
              <p className="text-[15px] font-semibold italic leading-[1.25] text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.55)]">
                Christmas
                <br />
                Edition
              </p>
              <span
                aria-hidden="true"
                className="mt-1.5 block h-[3px] w-11 rounded-full bg-[#E8323C]"
              />
            </div>
            <span
              aria-hidden="true"
              className="mt-1 h-9 w-px shrink-0 bg-white/35"
            />
            <div className="shrink-0">
              <p className="text-[15px] font-semibold italic leading-[1.25] text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.55)]">
                Collection
                <br />
                Gaming &amp; E-sport
              </p>
            </div>
          </div>

          {/* Arguments — 3 puces à icônes rouges, alignées à droite
              (pr 21 % : ne passent JAMAIS sous le rail de vignettes) */}
          <ul className="ml-auto mt-3 space-y-1.5 pr-[21%]">
            {HERO_FEATURES.map((f) => (
              <li
                key={f.label}
                className="flex items-center justify-end gap-2 text-right"
              >
                <span className="text-[11.5px] font-medium text-white/95 [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]">
                  {f.label}
                </span>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#E8323C]/95 shadow-[0_4px_12px_-3px_rgba(232,50,60,0.7)]">
                  <f.icon className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                </span>
              </li>
            ))}
          </ul>

          {/* Espace produit — le plan 1 flotte derrière (z-1) */}
          <div className="flex-1" />

          {/* Prix — 6'990 CHF -16% / 8'290 CHF barré */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.62, ease: EASE }}
            className="text-center"
          >
            <div className="flex items-center justify-center gap-2.5">
              <span className="text-[34px] font-extrabold tracking-tight text-white [text-shadow:0_3px_16px_rgba(0,0,0,0.65)]">
                {HERO_PRICE}&nbsp;CHF
              </span>
              {HERO_DISCOUNT !== null && (
                <span className="rounded-lg bg-[#E8323C] px-2.5 py-1 text-[15px] font-bold text-white shadow-[0_6px_18px_-4px_rgba(232,50,60,0.8)]">
                  -{HERO_DISCOUNT}%
                </span>
              )}
            </div>
            {HERO_COMPARE && (
              <p className="mt-0.5 text-[15px] font-medium text-white/60 line-through">
                {HERO_COMPARE}&nbsp;CHF
              </p>
            )}

            {/* CTA blanc pleine largeur — « Découvrir l'IMPERATOR → » */}
            <a
              href="#vedette"
              className="mx-auto mt-4 flex min-h-[46px] w-full max-w-[340px] items-center justify-center gap-2 rounded-full bg-white px-6 text-[15px] font-bold text-[#101114] shadow-[0_14px_34px_-10px_rgba(0,0,0,0.7)] transition-colors hover:bg-[#F4F3F0]"
            >
              Découvrir l&apos;IMPERATOR
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            {/* Points de carrousel */}
            <div
              aria-hidden="true"
              className="mx-auto mt-3 flex items-center justify-center gap-1.5"
            >
              <span className="h-2 w-2 rounded-full bg-white" />
              <span className="h-2 w-2 rounded-full bg-white/35" />
              <span className="h-2 w-2 rounded-full bg-white/35" />
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ——— Section ——— */

export function Hero() {
  const parallaxRef = usePointerParallax<HTMLElement>();
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Zoom vitrine au scroll (inchangé)…
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.045]);

  // …ET profondeur : chaque plan glisse à sa propre vitesse. L'arrière-
  // plan descend lentement, le contenu se décole vers le haut.
  const yBgD = useTransform(scrollYProgress, [0, 1], [0, 52]);
  const yFrontD = useTransform(scrollYProgress, [0, 1], [0, -54]);
  const yBgM = useTransform(scrollYProgress, [0, 1], [0, 46]);
  const yMidM = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const yFrontM = useTransform(scrollYProgress, [0, 1], [0, -48]);

  const dp = (v: MotionValue<number> | undefined) => (reduced ? undefined : v);

  return (
    <section
      id="accueil"
      ref={(node) => {
        sectionRef.current = node;
        parallaxRef.current = node;
      }}
      aria-label="Vitrine ElectroManiak — cockpits, bureaux et meubles gaming haut de gamme"
      className="relative flex flex-col overflow-hidden bg-[#0B0C0F]"
    >
      <motion.div
        style={reduced ? undefined : { scale }}
        className="relative will-change-transform"
      >
        {/* ——— Stage desktop (vitrine 2026) ——— */}
        <DesktopStage yBg={dp(yBgD)} yFront={dp(yFrontD)} />

        {/* ——— Stage mobile : maquette officielle ——— */}
        <MobileStage yBg={dp(yBgM)} yMid={dp(yMidM)} yFront={dp(yFrontM)} />
      </motion.div>

      {/* ——— Bandeau bas — livraison + actualité ——— */}
      <div className="border-t border-white/10 bg-[#0E0F12]/80">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 px-4 py-4 sm:px-6 md:grid-cols-[1fr_1fr_1.4fr]">
          {heroEvents.map((ev) => (
            <div key={ev.title} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-[#B81024]"
              />
              <div>
                <p className="text-xs font-semibold text-white/90">
                  {ev.title} · {ev.date}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-white/55">
                  {ev.text}
                </p>
              </div>
            </div>
          ))}
          <a
            href={heroNews.href}
            className="group flex items-start gap-3 md:border-l md:border-white/10 md:pl-6"
          >
            <span className="mt-0.5 inline-flex shrink-0 items-center rounded-md bg-[#B81024] px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              {heroNews.badge}
            </span>
            <p className="text-xs leading-relaxed text-white/65 transition-colors group-hover:text-white/90">
              {heroNews.text}{" "}
              <span className="font-semibold text-white underline underline-offset-4">
                Découvrir
              </span>
            </p>
          </a>
        </div>
      </div>
    </section>
  );
}
