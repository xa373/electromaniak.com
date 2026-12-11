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
import { productsBySlug } from "@/data/products";
import { ChristmasBaubles } from "@/components/site/ChristmasBaubles";
import { usePointerParallax } from "@/hooks/use-pointer-parallax";

/**
 * S1 — Héros « Luxury Gaming Retail » ÉPURÉ.
 *
 * Demande client : supprimer TOUT le texte du héros — ne garder que
 * le fond, le produit et le prix. Plus d'enseigne HTML, plus de H1
 * visible, plus de chips/CTA, plus de nav d'univers, plus de rail de
 * vignettes, plus de CTA blanc, plus de points de carrousel, plus de
 * bandeau bas (heroEvents / heroNews retirés de la section).
 *
 * MOBILE : scène Noël (tapis rouge, sapin, montagnes) + produit
 * détouré flottant (hero-float + ombre de contact) + prix posé plus
 * bas, sur un voile de lisibilité réservé à sa seule zone.
 *
 * DESKTOP : vitrine photographiée du pack 2026 (produit DANS la
 * photographie — aucun doublon HTML) + guirlande + reflets de vitre ;
 * le prix est posé sur la zone calme de la photo (porte vitrée, à
 * droite), descendu à hauteur du produit.
 *
 * SEO/a11y : un unique <h1> sr-only compense la disparition des titres
 * visibles — le document garde exactement un h1.
 *
 * PROFONDEUR : chaque plan porte un [data-depth] (parallaxe pointeur,
 * desktop) ET une vitesse de scroll propre (yBg / yMid / yFront).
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

/* ——— Prix héros — le seul texte de la section ——— */

function HeroPrice({ reduced }: { reduced: boolean }) {
  return (
    /* Entrée : montée + fondu, une seule fois au chargement (0,7 s).
       prefers-reduced-motion : initial=false → apparition directe. */
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.5, ease: EASE }}
    >
      {/* .hero-price porte le translateZ « pop » et l'ombre douce —
          hors du motion.div pour ne pas être écrasée par le transform
          inline de l'animation. */}
      <div className="hero-price">
        {/* Filet or — unique ornement du bloc */}
        <span aria-hidden="true" className="hero-price-rule" />
        <div className="hero-price-line">
          <span className="hero-price-amount">{HERO_PRICE}</span>
          <span className="hero-price-currency">CHF</span>
        </div>
        <div className="mt-3 flex items-center justify-center gap-3">
          {HERO_DISCOUNT !== null && (
            <span className="price-pill text-sm md:text-[15px]">
              -{HERO_DISCOUNT}%
            </span>
          )}
          {HERO_COMPARE && (
            <span className="hero-price-compare">{HERO_COMPARE}&nbsp;CHF</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ——— Stage desktop (vitrine du pack 2026) ——— */

interface DesktopStageProps {
  yBg?: MotionValue<number>;
  yFront?: MotionValue<number>;
  reduced: boolean;
}

function DesktopStage({ yBg, yFront, reduced }: DesktopStageProps) {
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

      {/* Guirlande 3D — pendue au bord HAUT de la vitrine, au-dessus de
          la photographie mais SOUS les reflets de vitre et le prix.
          mobile={false} : ce stage est déjà `hidden md:block`.
          Décor pur : pointer-events-none. */}
      <ChristmasBaubles mobile={false} />

      {/* Plan 2 — reflets de vitre */}
      <motion.div className="absolute inset-0" style={{ y: yFront }}>
        <div aria-hidden="true" className="vitrine-glass absolute inset-0" data-depth="9" />
      </motion.div>

      {/* Finitions — vignette de vitrine (coins assombris) + grain studio */}
      <div aria-hidden="true" className="vitrine-vignette absolute inset-0" />
      <div aria-hidden="true" className="vitrine-grain absolute inset-0" />

      {/* Plan 3 — LE SEUL texte du héros : le prix. Posé sur la zone
          calme de la photo (porte vitrée, à droite du produit qui
          occupe ~30-58 % de largeur), DESCENDU sous le niveau des
          anciens blocs de texte (top 27 % → 47 %) : la demande client
          « descendre le prix » est nette mais le bloc reste à distance
          du bord, au-dessus du pli. Léger décalage à gauche : les
          étagères éclairées de la porte écrasent l'or si le bloc se
          cale trop à droite. */}
      <motion.div className="absolute inset-0" style={{ y: yFront }}>
        <div className="absolute left-[68.5%] top-[47%] w-[23%]" data-depth="3">
          <HeroPrice reduced={reduced} />
        </div>
      </motion.div>
    </div>
  );
}

/* ——— Stage mobile : scène + produit flottant + prix, rien d'autre ——— */

interface MobileStageProps {
  yBg?: MotionValue<number>;
  yMid?: MotionValue<number>;
  yFront?: MotionValue<number>;
  reduced: boolean;
}

function MobileStage({ yBg, yMid, yFront, reduced }: MobileStageProps) {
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

      {/* Voile de lisibilité — UNIQUEMENT là où le prix se pose
          (le tiers bas) : l'entête site a déjà son propre scrim. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,8,11,0)_55%,rgba(7,8,11,0.42)_76%,rgba(7,8,11,0.88)_100%)]"
      />

      {/* Plan 1 — produit détouré IMPERATOR, flotte au-dessus du tapis.
          Remonté d'un souffle (33 % au lieu de 37,5 %) : le prix étant
          descendu, l'air entre le socle du cockpit et les chiffres
          reste généreux — composition épurée, rien ne se touche. */}
      <motion.div
        className="absolute left-[5%] top-[33%] z-[1] w-[70%]"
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

      {/* Plan 2 — le prix, seul texte, posé plus bas (pb généreux :
          il respire et reste au-dessus du pli sur 844 px de haut). */}
      <motion.div
        className="absolute inset-x-0 bottom-0 z-10 px-6 pb-7"
        style={{ y: yFront }}
      >
        <div data-depth="3">
          <HeroPrice reduced={reduced} />
        </div>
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

  // Zoom vitrine au scroll…
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.05]);

  // …ET profondeur : chaque plan glisse à sa propre vitesse. L'arrière-
  // plan descend lentement, le contenu se décole vers le haut. Le texte
  // étant parti, la scène vit par ses CALQUES — plages conservées,
  // légèrement ouvertes côté avant pour compenser l'épure.
  const yBgD = useTransform(scrollYProgress, [0, 1], [0, 52]);
  const yFrontD = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const yBgM = useTransform(scrollYProgress, [0, 1], [0, 46]);
  const yMidM = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const yFrontM = useTransform(scrollYProgress, [0, 1], [0, -52]);

  const dp = (v: MotionValue<number> | undefined) => (reduced ? undefined : v);

  return (
    <section
      id="accueil"
      ref={(node) => {
        sectionRef.current = node;
        parallaxRef.current = node;
      }}
      aria-label="Vitrine ElectroManiak — cockpits, bureaux et meubles gaming haut de gamme"
      className="relative overflow-hidden bg-[#0B0C0F]"
    >
      {/* Compensation SEO/a11y — les titres visibles ont disparu :
          exactement UN h1 dans le document, invisible à l'écran. */}
      <h1 className="sr-only">Cockpit gaming IMPERATOR — ElectroManiak</h1>

      <motion.div
        style={reduced ? undefined : { scale }}
        className="relative will-change-transform"
      >
        {/* ——— Stage desktop (vitrine 2026) ——— */}
        <DesktopStage yBg={dp(yBgD)} yFront={dp(yFrontD)} reduced={reduced ?? false} />

        {/* ——— Stage mobile : scène + produit + prix ——— */}
        <MobileStage yBg={dp(yBgM)} yMid={dp(yMidM)} yFront={dp(yFrontM)} reduced={reduced ?? false} />
      </motion.div>
    </section>
  );
}
