"use client";

import { useEffect, useRef } from "react";

/**
 * Édition Noël — guirlande suspendue 3D en haut du héros.
 *
 * Boules de Noël rouge / vert / blanches à pois (le code couleur demandé :
 * alliance rouge-vert avec des ronds blancs), pendues à des fils de
 * longueurs variées depuis le haut de la page. Volume 3D obtenu par
 * dégradés radiaux (reflet spéculaire + ombre interne), balancier doux
 * (rotation alternée autour du fil) et parallaxe pointeur à deux
 * profondeurs — le tout discret : pointer-events-none, z sous le contenu.
 *
 * Positions 100 % déterministes (aucun Math.random au rendu) → hydratation
 * stable. prefers-reduced-motion : balancier et parallaxe désactivés.
 */

interface Bauble {
  /** position horizontale en % de largeur */
  x: number;
  /** longueur du fil en px */
  string: number;
  /** diamètre de la sphère en px */
  size: number;
  variant: "rouge" | "vert" | "pois-rouge" | "pois-vert";
  /** durée du balancier en secondes */
  duration: number;
  /** décalage de phase du balancier en secondes */
  delay: number;
  /** facteur de parallaxe (0.35 = plan arrière lent, 1 = plan avant) */
  depth: number;
}

/** Plan arrière — petites boules, parallaxe faible (desktop uniquement). */
const BACK_ROW: Array<Bauble & { desktopOnly?: true }> = [
  { x: 5, string: 104, size: 22, variant: "vert", duration: 5.1, delay: -1.2, depth: 0.35, desktopOnly: true },
  { x: 24, string: 118, size: 20, variant: "pois-vert", duration: 4.6, delay: -2.8, depth: 0.35, desktopOnly: true },
  { x: 44, string: 100, size: 21, variant: "rouge", duration: 5.4, delay: -0.6, depth: 0.35, desktopOnly: true },
  { x: 63, string: 122, size: 20, variant: "pois-rouge", duration: 4.9, delay: -3.4, depth: 0.35, desktopOnly: true },
  { x: 82, string: 106, size: 22, variant: "vert", duration: 5.2, delay: -1.9, depth: 0.35, desktopOnly: true },
];

/** Plan avant — boules majeures, parallaxe marquée (desktop uniquement). */
const FRONT_ROW: Array<Bauble & { desktopOnly?: true }> = [
  { x: 11, string: 118, size: 34, variant: "rouge", duration: 4.4, delay: -0.4, depth: 1, desktopOnly: true },
  { x: 31, string: 128, size: 30, variant: "pois-rouge", duration: 5.0, delay: -2.2, depth: 1, desktopOnly: true },
  { x: 51, string: 112, size: 36, variant: "vert", duration: 4.2, delay: -1.5, depth: 1, desktopOnly: true },
  { x: 68, string: 122, size: 32, variant: "pois-vert", duration: 5.3, delay: -3.1, depth: 1, desktopOnly: true },
  { x: 93, string: 112, size: 34, variant: "rouge", duration: 4.7, delay: -2.6, depth: 1, desktopOnly: true },
];

/** Variante mobile — 3 boules, fils courts pour rester sous le header. */
const MOBILE_ROW: Bauble[] = [
  { x: 16, string: 106, size: 26, variant: "rouge", duration: 4.5, delay: -0.8, depth: 1 },
  { x: 49, string: 122, size: 28, variant: "pois-rouge", duration: 5.1, delay: -1.7, depth: 1 },
  { x: 84, string: 108, size: 26, variant: "vert", duration: 4.8, delay: -2.9, depth: 1 },
];

function BaubleFigure({ b }: { b: Bauble & { desktopOnly?: true } }) {
  const opacity = b.depth < 1 ? 0.82 : 1;
  return (
    <div
      className={`absolute top-0 flex flex-col items-center ${
        b.desktopOnly ? "hidden md:flex" : ""
      }`}
      style={{
        left: `${b.x}%`,
        opacity,
        transform:
          "translateX(-50%) translate3d(calc(var(--px, 0) * " +
          b.depth +
          " * 1px), calc(var(--py, 0) * " +
          b.depth +
          " * 1px), 0)",
      }}
    >
      {/* Fil + anneau + capuchon + sphère — balancier autour du point haut */}
      <div
        className="bauble-swing flex flex-col items-center"
        style={{ animationDuration: `${b.duration}s`, animationDelay: `${b.delay}s` }}
      >
        <span
          className="bauble-string block w-px"
          style={{ height: b.string }}
          aria-hidden="true"
        />
        <span className="bauble-loop relative -mt-px block h-2.5 w-2.5 rounded-full" aria-hidden="true" />
        <span className="bauble-cap -mt-1 block h-2.5 w-[38%] min-w-[10px] rounded-[3px]" aria-hidden="true" />
        <span
          className={`bauble-sphere bauble-sphere-${b.variant} block`}
          style={{ width: b.size, height: b.size }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

/** Props de la guirlande — composition contrôlable par le monteur. */
interface ChristmasBaublesProps {
  /** Inclure la rangée mobile allégée (3 boules, masquée ≥ md) ?
   *  Défaut : true. Passer false quand la guirlande est montée dans un
   *  conteneur DÉJÀ réservé au desktop (ex. le stage vitrine du héros,
   *  lui-même `hidden md:block`) — évite un DOM fantôme inutile et tout
   *  risque de collision avec la maquette mobile, volontairement dense. */
  mobile?: boolean;
}

export function ChristmasBaubles({ mobile = true }: ChristmasBaublesProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let running = false;

    const tick = () => {
      // Interpolation amortie — mouvement fluide, sans à-coups
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      root.style.setProperty("--px", curX.toFixed(2));
      root.style.setProperty("--py", curY.toFixed(2));
      if (Math.abs(targetX - curX) > 0.05 || Math.abs(targetY - curY) > 0.05) {
        raf = window.requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2; // -1 → 1
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetX = nx * 12; // dérive horizontale max ±12px
      targetY = ny * 7; // dérive verticale max ±7px
      if (!running) {
        running = true;
        raf = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[260px] select-none overflow-visible"
    >
      {/* Plan arrière — profondeur (masqué mobile) */}
      {BACK_ROW.map((b, i) => (
        <BaubleFigure key={`back-${i}`} b={b} />
      ))}
      {/* Plan avant — boules majeures (masqué mobile) */}
      {FRONT_ROW.map((b, i) => (
        <BaubleFigure key={`front-${i}`} b={b} />
      ))}
      {/* Mobile — composition allégée : 3 boules seulement (optionnelle) */}
      {mobile && (
        <div className="md:hidden">
          {MOBILE_ROW.map((b, i) => (
            <BaubleFigure key={`mobile-${i}`} b={b} />
          ))}
        </div>
      )}
    </div>
  );
}
