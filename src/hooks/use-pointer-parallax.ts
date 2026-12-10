"use client";

import { useEffect, useRef } from "react";

/**
 * Parallaxe pointeur 2.5D pour le héros vitrine ElectroManiak.
 *
 * Chaque élément porteur de [data-depth] (valeur = amplitude max en px)
 * est translaté en fonction de la position du pointeur, avec une
 * interpolation amortie en rAF (mouvement cinématique, jamais sec).
 *
 * Discipline (unslop) :
 * - amplitude stricte — la composition centrée reste la pose de référence ;
 * - pointer: coarse exclu (tactile = pas de parallaxe) ;
 * - prefers-reduced-motion: reduce exclu ;
 * - rAF auto-stopée quand la cible est atteinte (zéro travail au repos).
 */
export function usePointerParallax<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const stage = ref.current;
    if (!stage) return;

    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    const layers = Array.from(
      stage.querySelectorAll<HTMLElement>("[data-depth]")
    );
    if (layers.length === 0) return;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;

    const tick = () => {
      cx += (tx - cx) * 0.075;
      cy += (ty - cy) * 0.075;
      for (const el of layers) {
        const depth = Number.parseFloat(el.dataset.depth ?? "0");
        const x = -cx * depth;
        const y = -cy * depth * 0.58;
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      }
      if (Math.abs(tx - cx) > 0.0012 || Math.abs(ty - cy) > 0.0012) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2; // -1 .. 1
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      schedule();
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      schedule();
    };

    stage.addEventListener("pointermove", onMove, { passive: true });
    stage.addEventListener("pointerleave", onLeave, { passive: true });

    return () => {
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return ref;
}
