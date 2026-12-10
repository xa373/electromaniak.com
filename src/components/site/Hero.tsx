"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { Armchair, LampDesk, Gift, Sofa } from "lucide-react";
import { productsBySlug } from "@/data/products";
import { heroEvents, heroNews } from "@/data/content";
import { site } from "@/data/site";
import { LogoMark } from "./Logo";
import { usePointerParallax } from "@/hooks/use-pointer-parallax";

/**
 * S1 — Héros vitrine 2.5D « Luxury Gaming Retail ».
 *
 * La référence visuelle est une vitrine de boutique luxueuse : façade,
 * enseigne lumineuse, showroom en profondeur, cockpit IMPERATOR présenté
 * dans un anneau LED, décor de Noël argenté. Reproduction en couches :
 *   plan 0 — vitrine photographiée (générée, sans texte) ;
 *   plan 1 — produit AUTHENTIQUE détouré (photo catalogue) + ombre de contact ;
 *   plan 2 — reflets de vitre ;
 *   plan 3 — contenu commercial HTML (prix, liens, e-commerce réel).
 *
 * Le pointeur anime la profondeur (amplitudes limitées par calque) ;
 * tactile et prefers-reduced-motion restent statiques.
 */

/** 699000 → "6'990" (séparateur suisse). */
function chf(cents: number): string {
  return (cents / 100)
    .toFixed(0)
    .replace(/\B(?=(\d{3})+(?!\d))/g, "'");
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* ——— Contenu commercial partagé (desktop + mobile) ——— */

function CollectionList({ className = "" }: { className?: string }) {
  const items = [
    { icon: Armchair, label: "Cockpits high-tech" },
    { icon: LampDesk, label: "Bureaux gaming" },
    { icon: Sofa, label: "Meubles gaming" },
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

function PriceFeature({ compact = false }: { compact?: boolean }) {
  const product = productsBySlug["cockpit-cluvens-imperator"];
  const price = chf(product.priceCents);
  const compare = product.compareAtCents ? chf(product.compareAtCents) : null;
  const discount = product.compareAtCents
    ? Math.round((1 - product.priceCents / product.compareAtCents) * 100)
    : null;

  return (
    <div className={compact ? "" : "mt-3"}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-baseline rounded-xl bg-[#B81024] px-3.5 py-2 text-xl font-extrabold tracking-tight text-white shadow-[0_10px_28px_-8px_rgba(184,16,36,0.65)] md:px-4 md:text-2xl">
          {price}&nbsp;CHF
        </span>
        {discount !== null && (
          <span className="rounded-lg bg-[#B81024]/90 px-2.5 py-1.5 text-sm font-bold text-white">
            -{discount}%
          </span>
        )}
        {compare && (
          <span className="text-sm font-medium text-white/60 line-through md:text-base">
            {compare}&nbsp;CHF
          </span>
        )}
      </div>
      <a
        href="#cheque-noel"
        className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-[#1D6B3C]/70 bg-[#14532D]/80 px-3.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#1D6B3C] md:text-xs"
      >
        <Gift className="h-3.5 w-3.5" aria-hidden="true" />
        Chèque Noël 200 CHF
      </a>
    </div>
  );
}

/* ——— Enseigne lumineuse (HTML, variante rouge de l'emblème) ——— */

function Signage() {
  /* Variante « enseigne » de l'emblème : cadre et éclair rouges (la
     vitrine de la référence porte l'identité rouge/noir, pas le néon vert). */
  const signVars = {
    "--logo-ring-1": "#F6D9D3",
    "--logo-ring-2": "#C8283C",
    "--logo-ring-3": "#8F1120",
    "--logo-hairline": "rgba(255,255,255,0.45)",
    "--logo-bolt-1": "#FFE3DC",
    "--logo-bolt-2": "#B81024",
    "--logo-bolt-3": "#7A0A18",
    "--logo-led": "#F3D8B3",
  } as React.CSSProperties;

  return (
    <div
      aria-hidden="true"
      style={signVars}
      className="pointer-events-none absolute left-1/2 top-[14.5%] z-20 hidden -translate-x-1/2 items-center gap-3 xl:flex"
    >
      {/* Finition — halo lumineux derrière l'enseigne (ressort du fond) */}
      <span
        aria-hidden="true"
        className="enseigne-halo absolute -inset-x-24 -inset-y-9"
      />
      <LogoMark className="relative h-11 w-11 shrink-0 drop-shadow-[0_2px_8px_rgba(184,16,36,0.35)]" />
      <span className="relative flex flex-col leading-none">
        <span className="text-lg font-extrabold uppercase tracking-[0.14em] text-[#101114] drop-shadow-[0_1px_0_rgba(255,255,255,0.55)]">
          Electro<span className="text-[#B81024]">maniak</span>
        </span>
        <span className="mt-1.5 flex items-center gap-2 self-center">
          <span className="h-px w-6 bg-[#B81024]/70" />
          <span className="text-[9px] font-bold uppercase tracking-[0.5em] text-[#B81024]">
            Gaming
          </span>
          <span className="h-px w-6 bg-[#B81024]/70" />
        </span>
      </span>
    </div>
  );
}

/* ——— Calques du stage ——— */

interface StageLayersProps {
  variant: "desktop" | "mobile";
}

function StageLayers({ variant }: StageLayersProps) {
  const desktop = variant === "desktop";

  /* Géométrie calée sur les visuels générés (fractions du stage) :
     desktop — anneau LED centré à 43.2 % / cockpit posé à 80 % ;
     mobile  — piédestal rond centré / cockpit posé à 79 %. */
  const cockpitStyle = desktop
    ? { left: "43.2%", bottom: "20%", width: "25.2%" }
    : { left: "50%", bottom: "20.5%", width: "54%" };

  return (
    <>
      {/* Plan 0 — la vitrine photographiée */}
      <div className="absolute inset-0" data-depth={desktop ? "6" : "4"}>
        <Image
          src={
            desktop
              ? "/images/hero/vitrine-desktop.webp"
              : "/images/hero/vitrine-mobile.webp"
          }
          alt=""
          aria-hidden="true"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>

      {/* Finition — bloom LED chaud autour de l'anneau du cockpit */}
      <div
        aria-hidden="true"
        className="vitrine-led-halo absolute inset-0"
        style={
          desktop
            ? undefined
            : ({ "--halo-x": "50%", "--halo-y": "58%" } as React.CSSProperties)
        }
      />

      {/* Plan 1 — produit authentique + ombre de contact */}
      <div
        className="absolute"
        style={{ ...cockpitStyle, transform: "translateX(-50%)" }}
      >
        <div data-depth={desktop ? "13" : "10"}>
          {/* Finition — reflet du produit dans le sol verni de la vitrine */}
          <div
            aria-hidden="true"
            className="vitrine-floor-reflection pointer-events-none absolute inset-x-0 top-full h-[30%] overflow-hidden"
          >
            <Image
              src="/images/hero/cockpit-imperator.webp"
              alt=""
              aria-hidden="true"
              width={1200}
              height={1452}
              sizes={desktop ? "26vw" : "54vw"}
              className="h-auto w-full"
            />
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.965 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, delay: 0.18, ease: EASE }}
          >
            <div
              aria-hidden="true"
              className="vitrine-contact-shadow absolute inset-x-[8%] bottom-[-3.5%] h-[7%]"
            />
            <Image
              src="/images/hero/cockpit-imperator.webp"
              alt="Cockpit gaming IMPERATOR — station de jeu haut de gamme présentée dans la vitrine ElectroManiak"
              width={1200}
              height={1452}
              priority
              sizes={desktop ? "26vw" : "54vw"}
              className="relative h-auto w-full"
            />
          </motion.div>
        </div>
      </div>

      {/* Plan 2 — reflets de vitre */}
      <div
        aria-hidden="true"
        className="vitrine-glass absolute inset-0"
        data-depth={desktop ? "9" : "7"}
      />

      {/* Finitions — vignette de vitrine (coins assombris) + grain studio */}
      <div aria-hidden="true" className="vitrine-vignette absolute inset-0" />
      <div aria-hidden="true" className="vitrine-grain absolute inset-0" />

      {/* Plan 3 — contenu commercial */}
      {desktop ? (
        <>
          <Signage />
          <div className="absolute left-[11.5%] top-[27%] w-[18.5%]" data-depth="2.5">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-white/85 md:text-[11px]">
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
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-white/40 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10 md:text-sm"
                >
                  WhatsApp
                </a>
              </div>
            </motion.div>
          </div>
          <div
            className="absolute left-[55.8%] top-[25.5%] hidden w-[16%] lg:block xl:w-[15%]"
            data-depth="2.5"
          >
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.42, ease: EASE }}
            >
              <p className="text-xs font-medium leading-snug text-white/90 md:text-sm">
                Cockpit Gaming
              </p>
              <p className="text-lg font-extrabold uppercase tracking-[0.08em] text-white md:text-xl lg:text-2xl">
                Imperator
              </p>
              <PriceFeature />
            </motion.div>
          </div>
        </>
      ) : (
        <div className="absolute left-[8%] top-[15%] w-[74%]" data-depth="2.5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-white/85">
              Collection
            </p>
            <h1 className="mt-2 text-3xl font-bold leading-[1.1] text-white">
              Gaming
              <br />
              &amp; E-sport
              <span className="sr-only">
                {" "}
                — collection officielle ElectroManiak Gaming
              </span>
            </h1>
            <p className="mt-3 inline-flex items-center rounded-full bg-[#B81024] px-3.5 py-1.5 text-[11px] font-semibold italic text-white">
              Collection haute gamme 2026
            </p>
            <CollectionList className="mt-4" />
          </motion.div>
        </div>
      )}
    </>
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
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.045]);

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
      {/* Bandeau supérieur — rappel de l'offre (cohérence header/vitrine) */}
      <motion.div style={reduced ? undefined : { scale }} className="relative will-change-transform">
        {/* ——— Stage desktop ——— */}
        <div className="vitrine-stage relative hidden aspect-[1344/768] w-full md:block">
          <StageLayers variant="desktop" />
        </div>

        {/* ——— Stage mobile (composition dédiée) ——— */}
        <div className="vitrine-stage relative aspect-[768/1344] w-full md:hidden">
          <StageLayers variant="mobile" />
        </div>
      </motion.div>

      {/* ——— Panneau commercial mobile & tablette (lisibilité garantie) ——— */}
      <div className="bg-[#0B0C0F] px-5 pb-7 pt-1 lg:hidden">
        <motion.div
          initial={reduced ? undefined : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
        >
          <p className="text-xs font-medium text-white/85">
            Cockpit Gaming{" "}
            <span className="font-extrabold uppercase tracking-[0.08em] text-white">
              Imperator
            </span>
          </p>
          <PriceFeature compact />
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <a
              href="#vedette"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#101114] transition-colors hover:bg-[#F4F3F0]"
            >
              Découvrir l&apos;IMPERATOR
            </a>
            <a
              href={site.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              WhatsApp
            </a>
          </div>
        </motion.div>
      </div>

      {/* ——— Bandeau bas — livraison + actualité ——— */}
      <div className="border-t border-white/10 bg-[#0E0F12]">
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
