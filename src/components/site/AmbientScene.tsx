"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";

/**
 * SCÈNE AMBIANTE SITE ENTIER — « ElectroManiak Obsidienne »
 *
 * Décor cinématique FIXE derriÈRE toute la page (z-0) : la page elle-même
 * (z-10, voir src/app/page.tsx) est peinte par-dessus avec des fonds
 * translucides, laissant voir la scène à travers chaque section.
 *
 * Calques (ordre interne) :
 *   1. .ambient-base      — socle profond : dégradé vertical + deux lueurs
 *                           radiales (cramoisie haut-gauche, sapin bas-droite).
 *   2. .ambient-aurora    — trois rubanes-aurores géantes (rouge cadeau,
 *                           vert sapin, or très pâle). Bords doux obtenus par
 *                           les paliers d'alpha des dégradés radiaux — JAMAIS
 *                           de filter: blur() sur ces grandes surfaces (perf).
 *   3. .ambient-bokeh     — 14 orbes lumineuses déterministes (ronds blancs
 *                           de la marque + or / rouge / vert sapin) qui
 *                           flottent et scintillent. ~8 masquées sous md.
 *   4. .ambient-spotlight — projecteur qui suit le pointeur (amorti rAF,
 *                           lerp 0.06). Actif uniquement pointer: fine et
 *                           sans prefers-reduced-motion.
 *   5. .ambient-vignette  — assombrissement cinématique des bords.
 *   6. .ambient-grain     — grain photographique (même recette que
 *                           .vitrine-grain) anti-banding.
 *
 * PROFONDEUR AU DÉFILEMENT : un unique écouteur scroll passif + rAF écrit
 * --amb-scroll (scrollY en px) sur la racine ; chaque calque translate via
 * calc() avec son propre coefficient (a × -0.05, b × -0.09, c × -0.13,
 * bokeh × -0.03) — parallaxe à un seul listener, zéro layout thrash.
 *
 * DÉTERMINISME : positions, tailles, durées et retards sont codés en dur
 * dans ORBS (aucun Math.random(), aucun Date() au rendu) — le HTML servi
 * par le serveur et l'hydratation client sont strictement identiques.
 *
 * ACCESSIBILITÉ / PERF : aria-hidden, pointer-events-none, select-none ;
 * prefers-reduced-motion coupe toutes les animations CSS et les effets JS.
 * Les écouteurs sont passifs et retirés au démontage.
 */

/** Orbe bokeh — position, ton et chorégraphie entièrement déterministes. */
interface AmbientOrb {
  /** Position horizontale dans la scène (%) */
  left: string;
  /** Position verticale dans la scène (%) */
  top: string;
  /** Diamètre en px (6–26) */
  size: number;
  /** Ton de la lueur — reprend les tokens de l'édition Noël */
  tone: "blanc" | "or" | "rouge" | "vert";
  /** Durée du flottement (s) */
  floatDuration: number;
  /** Retard négatif de désynchronisation du flottement (s) */
  floatDelay: number;
  /** Amplitude verticale du flottement (px) */
  amplitude: number;
  /** Durée du scintillement (s) */
  twinkleDuration: number;
  /** Retard négatif du scintillement (s) */
  twinkleDelay: number;
  /** true = orbe réservée aux écrans ≥ md (le mobile n'en rend que 6) */
  desktopOnly: boolean;
}

/**
 * 14 orbes codées en dur — 6 visibles sur mobile, 8 supplémentaires au
 * desktop (densité supérieure sur grand écran, coût nul sur téléphone).
 */
const ORBS: AmbientOrb[] = [
  { left: "6%",  top: "18%", size: 14, tone: "blanc", floatDuration: 11,   floatDelay: -2,   amplitude: 12, twinkleDuration: 6.5, twinkleDelay: -1,   desktopOnly: false },
  { left: "22%", top: "64%", size: 8,  tone: "or",    floatDuration: 13,   floatDelay: -7,   amplitude: 14, twinkleDuration: 7.2, twinkleDelay: -3,   desktopOnly: false },
  { left: "38%", top: "30%", size: 10, tone: "rouge", floatDuration: 9.5,  floatDelay: -4,   amplitude: 10, twinkleDuration: 5.8, twinkleDelay: -2,   desktopOnly: false },
  { left: "57%", top: "72%", size: 16, tone: "blanc", floatDuration: 15,   floatDelay: -9,   amplitude: 16, twinkleDuration: 8,   twinkleDelay: -5,   desktopOnly: false },
  { left: "70%", top: "22%", size: 7,  tone: "vert",  floatDuration: 12,   floatDelay: -3,   amplitude: 12, twinkleDuration: 6.2, twinkleDelay: -4,   desktopOnly: false },
  { left: "88%", top: "48%", size: 12, tone: "or",    floatDuration: 14,   floatDelay: -6,   amplitude: 15, twinkleDuration: 7.5, twinkleDelay: -6,   desktopOnly: false },
  { left: "13%", top: "84%", size: 9,  tone: "vert",  floatDuration: 10.5, floatDelay: -5,   amplitude: 11, twinkleDuration: 6.8, twinkleDelay: -2.5, desktopOnly: true },
  { left: "30%", top: "8%",  size: 6,  tone: "blanc", floatDuration: 9,    floatDelay: -1,   amplitude: 10, twinkleDuration: 5.5, twinkleDelay: -1.5, desktopOnly: true },
  { left: "45%", top: "52%", size: 20, tone: "blanc", floatDuration: 16,   floatDelay: -10,  amplitude: 18, twinkleDuration: 9,   twinkleDelay: -7,   desktopOnly: true },
  { left: "63%", top: "12%", size: 8,  tone: "rouge", floatDuration: 11,   floatDelay: -8,   amplitude: 13, twinkleDuration: 6.4, twinkleDelay: -3.5, desktopOnly: true },
  { left: "76%", top: "86%", size: 26, tone: "or",    floatDuration: 15.5, floatDelay: -11,  amplitude: 18, twinkleDuration: 8.4, twinkleDelay: -8,   desktopOnly: true },
  { left: "93%", top: "70%", size: 10, tone: "vert",  floatDuration: 12.5, floatDelay: -7.5, amplitude: 14, twinkleDuration: 7,   twinkleDelay: -5.5, desktopOnly: true },
  { left: "17%", top: "40%", size: 7,  tone: "rouge", floatDuration: 10,   floatDelay: -3.5, amplitude: 11, twinkleDuration: 5.6, twinkleDelay: -2.2, desktopOnly: true },
  { left: "82%", top: "6%",  size: 9,  tone: "blanc", floatDuration: 13.5, floatDelay: -5.5, amplitude: 13, twinkleDuration: 7.8, twinkleDelay: -4.5, desktopOnly: true },
];

/**
 * Coefficients de parallaxe au défilement — posés sur les WRAPPERS des
 * aurores (les rubanes elles-mêmes sont animées par keyframes : deux
 * transforms sur un même élément s'écraseraient).
 */
const PARALLAX_LAYERS = [
  { depth: "-0.05" },
  { depth: "-0.09" },
  { depth: "-0.13" },
] as const;

export function AmbientScene() {
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);

  /* ——— Parallaxe au défilement : un seul listener passif + rAF ——— */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scene = sceneRef.current;
    if (!scene) return;

    let raf = 0;
    const write = () => {
      raf = 0;
      scene.style.setProperty("--amb-scroll", `${window.scrollY}`);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(write);
    };

    write(); // position initiale (rechargement en milieu de page)
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* ——— Projecteur : suivi amorti du pointeur (rAF, lerp 0.06) ——— */
  useEffect(() => {
    // Desktop + souris uniquement, et jamais sous prefers-reduced-motion
    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) return;

    const spotlight = spotlightRef.current;
    if (!spotlight) return;

    const lerp = 0.06;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight * 0.4;
    let currentX = targetX;
    let currentY = targetY;
    let raf = 0;
    let running = false;
    let visible = false;

    const tick = () => {
      currentX += (targetX - currentX) * lerp;
      currentY += (targetY - currentY) * lerp;
      spotlight.style.setProperty("--sx", `${currentX}px`);
      spotlight.style.setProperty("--sy", `${currentY}px`);
      if (Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };
    const kick = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };
    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        visible = true;
        spotlight.style.opacity = "1";
      }
      kick();
    };
    const onLeave = () => {
      visible = false;
      spotlight.style.opacity = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    // Sortie de la fenêtre (documentElement) + perte de focus → extinction douce
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  return (
    <div
      ref={sceneRef}
      aria-hidden="true"
      className="ambient-scene select-none"
    >
      {/* 1 — Socle profond : dégradé obsidienne + deux lueurs fondues */}
      <div className="ambient-base" />

      {/* 2 — Aurores : wrapper de parallaxe + rubane animée en keyframes */}
      {PARALLAX_LAYERS.map((layer, i) => (
        <div
          key={layer.depth}
          className={`ambient-parallax ambient-parallax-${["a", "b", "c"][i]}`}
        >
          <div className={`ambient-aurora ambient-aurora-${["a", "b", "c"][i]}`} />
        </div>
      ))}

      {/* 3 — Bokeh : 14 orbes déterministes, flottantes et scintillantes */}
      <div className="ambient-bokeh">
        {ORBS.map((orb, i) => (
          <div
            key={i}
            className={`ambient-orb ambient-orb--${orb.tone} ${
              orb.desktopOnly ? "hidden md:block" : ""
            }`}
            style={
              {
                left: orb.left,
                top: orb.top,
                width: orb.size,
                height: orb.size,
                "--orb-amp": `${orb.amplitude}px`,
                "--orb-float-d": `${orb.floatDuration}s`,
                "--orb-float-delay": `${orb.floatDelay}s`,
                "--orb-tw-d": `${orb.twinkleDuration}s`,
                "--orb-tw-delay": `${orb.twinkleDelay}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* 4 — Projecteur pointeur (opacité pilotée en JS, 0 par défaut) */}
      <div ref={spotlightRef} className="ambient-spotlight" />

      {/* 5 — Vignette cinématique des bords */}
      <div className="ambient-vignette" />

      {/* 6 — Grain photographique anti-banding */}
      <div className="ambient-grain" />
    </div>
  );
}
