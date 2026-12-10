"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Tilt 3D « spotlight » — la carte s'incline en perspective vers le
 * pointeur et laisse passer un reflet lumineux qui le suit.
 *
 * Architecture 100 % impérative (callback ref) : AUCUNE valeur de ref
 * lue pendant le rendu — le style est appliqué directement sur
 * l'élément, et le glare est piloté par l'attribut data-tilt-active
 * (voir .tilt-host dans globals.css). Conçu pour rester sobre :
 * - actif uniquement à la souris (pointer fine) — tactile épargné ;
 * - désactivé sous prefers-reduced-motion ;
 * - au repos, l'élément reprend sa transition CSS d'origine
 *   (retour élastique doux via .glass-card).
 *
 * Usage :
 *   const tiltRef = useTilt3D<HTMLArticleElement>(6);
 *   <article ref={tiltRef} className="glass-card tilt-host …">
 *     …
 *     <span className="tilt-glare …" aria-hidden="true" />
 *   </article>
 */
export function useTilt3D<T extends HTMLElement = HTMLDivElement>(max = 6) {
  const frame = useRef(0);
  const detach = useRef<(() => void) | null>(null);
  const motionAllowed = useRef(true);
  const maxRef = useRef(max);

  // Souris fine + mouvement autorisé uniquement (muté hors rendu)
  useEffect(() => {
    maxRef.current = max;
  }, [max]);
  useEffect(() => {
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqCoarse = window.matchMedia("(pointer: coarse)");
    const update = () => {
      motionAllowed.current = !mqReduced.matches && !mqCoarse.matches;
    };
    update();
    mqReduced.addEventListener("change", update);
    mqCoarse.addEventListener("change", update);
    return () => {
      mqReduced.removeEventListener("change", update);
      mqCoarse.removeEventListener("change", update);
      window.cancelAnimationFrame(frame.current);
    };
  }, []);

  /** Callback ref : attache/détache les listeners au montage. */
  return useCallback(
    (el: T | null) => {
      detach.current?.();
      detach.current = null;
      if (!el) return;

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || !motionAllowed.current) return;
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width; // 0 → 1
        const py = (e.clientY - rect.top) / rect.height;
        window.cancelAnimationFrame(frame.current);
        frame.current = window.requestAnimationFrame(() => {
          const m = maxRef.current;
          el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
          el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
          el.style.transition = "transform 90ms linear";
          el.style.transform = `perspective(900px) translateY(-4px) rotateX(${(
            (0.5 - py) * 2 * m
          ).toFixed(2)}deg) rotateY(${((px - 0.5) * 2 * m).toFixed(2)}deg)`;
          el.dataset.tiltActive = "1";
        });
      };

      const onLeave = () => {
        window.cancelAnimationFrame(frame.current);
        // transition/transform inline vidés → reprise de la transition CSS
        // d'origine (.glass-card) : retour élastique doux
        el.style.transition = "";
        el.style.transform = "";
        delete el.dataset.tiltActive;
      };

      el.addEventListener("pointermove", onMove, { passive: true });
      el.addEventListener("pointerleave", onLeave);
      detach.current = () => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
        onLeave();
      };
    },
    []
  );
}
