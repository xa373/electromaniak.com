"use client";

import { useEffect, useRef } from "react";

/**
 * Édition Noël — voile de neige au-dessus du site (neige + étoiles).
 *
 * Canvas plein écran, pointer-events-none (jamais bloquant), rendu
 * optimisé : sprites pré-dessinés (drawImage, zéro gradient par frame),
 * densité calculée sur la surface, boucle requestAnimationFrame suspendue
 * quand l'onglet est masqué, respect de prefers-reduced-motion.
 *
 * flocons : cœur blanc + halo ardoisé → visibles sur fond blanc ET sombre.
 *           Trois plans de profondeur (arrière-plan, milieu, gros flocons
 *           de premier plan) pour une neige dense et vivante.
 * étoiles : scintillements dorés discrets.
 *
 * (Les cadeaux qui tombaient ont été retirés — neige uniquement.)
 */

interface Flake {
  x: number;
  y: number;
  r: number;
  speed: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
  /** Index du sprite pré-dessiné (0 = loin, 1 = milieu, 2 = premier plan). */
  sprite: number;
}

interface Spark {
  x: number;
  y: number;
  r: number;
  phase: number;
  freq: number;
}

export function ChristmasSnow() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let raf = 0;
    const flakes: Flake[] = [];
    const sparks: Spark[] = [];

    /* ——— Sprites de flocons pré-dessinés (perf : aucun gradient par frame) ——— */
    const sprites: HTMLCanvasElement[] = [];
    const buildSprites = (dpr: number) => {
      sprites.length = 0;
      // [rayon du cœur, alpha du halo, flou du premier plan]
      const recipes = [
        { core: 2.4, halo: 0.42, blur: 0 },   // plan lointain — petits
        { core: 3.2, halo: 0.5, blur: 0 },    // plan moyen
        { core: 4.6, halo: 0.58, blur: 1.1 }, // premier plan — gros, flous
      ];
      for (const r of recipes) {
        const pad = 14;
        const size = Math.ceil((r.core * 3.6 + pad) * dpr);
        const c = document.createElement("canvas");
        c.width = size;
        c.height = size;
        const sctx = c.getContext("2d");
        if (!sctx) continue;
        sctx.scale(dpr, dpr);
        const cx = size / dpr / 2;
        const cy = size / dpr / 2;
        // Halo ardoisé — rend le flocon lisible sur fond blanc comme sombre
        const halo = sctx.createRadialGradient(cx, cy, 0, cx, cy, r.core * 3.4);
        halo.addColorStop(0, `rgba(148, 160, 178, ${r.halo})`);
        halo.addColorStop(1, "rgba(148, 160, 178, 0)");
        sctx.fillStyle = halo;
        sctx.beginPath();
        sctx.arc(cx, cy, r.core * 3.4, 0, Math.PI * 2);
        sctx.fill();
        // Cœur blanc
        if (r.blur > 0) sctx.filter = `blur(${r.blur}px)`;
        sctx.fillStyle = "#FFFFFF";
        sctx.beginPath();
        sctx.arc(cx, cy, r.core, 0, Math.PI * 2);
        sctx.fill();
        sctx.filter = "none";
        sprites.push(c);
      }
    };

    const seed = () => {
      const area = width * height;
      // Densité « neige généreuse » demandée : ~1 flocon / 4 200 px,
      // plafonnée pour la perf (DPR déjà plafonné à 2).
      const count = Math.min(400, Math.max(150, Math.round(area / 4200)));
      flakes.length = 0;
      for (let i = 0; i < count; i++) {
        // Répartition par plan : 42 % loin, 38 % moyen, 20 % premier plan
        const dice = Math.random();
        const sprite = dice < 0.42 ? 0 : dice < 0.8 ? 1 : 2;
        const depth = sprite === 0 ? 0.7 : sprite === 1 ? 1 : 1.55;
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: depth,
          speed: (0.45 + Math.random() * 0.8) * depth,
          swayAmp: (10 + Math.random() * 26) * depth,
          swayFreq: 0.0004 + Math.random() * 0.0009,
          phase: Math.random() * Math.PI * 2,
          alpha: sprite === 2 ? 0.75 + Math.random() * 0.25 : 0.5 + Math.random() * 0.5,
          sprite,
        });
      }
      const sparkCount = Math.round(count / 8);
      sparks.length = 0;
      for (let i = 0; i < sparkCount; i++) {
        sparks.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.9,
          r: 1 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
          freq: 0.0008 + Math.random() * 0.0016,
        });
      }
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildSprites(dpr);
      seed();
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      const wind = Math.sin(t * 0.00022) * 0.5;

      // Étoiles dorées scintillantes
      for (const s of sparks) {
        const a = 0.25 + 0.75 * Math.abs(Math.sin(t * s.freq + s.phase));
        ctx.globalAlpha = a * 0.85;
        ctx.fillStyle = "#D9B45B";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = a * 0.3;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Flocons — sprites pré-dessinés, tombée + balancement + vent
      for (const f of flakes) {
        const x = f.x + Math.sin(t * f.swayFreq + f.phase) * f.swayAmp + wind * 16 * f.r;
        const wrapped = ((x % (width + 60)) + width + 60) % (width + 60) - 30;
        const sprite = sprites[f.sprite];
        if (!sprite) continue;
        ctx.globalAlpha = f.alpha;
        const drawSize = sprite.width / (window.devicePixelRatio || 1);
        ctx.drawImage(sprite, wrapped - drawSize / 2, f.y - drawSize / 2, drawSize, drawSize);
      }
      ctx.globalAlpha = 1;
    };

    const step = (t: number) => {
      draw(t);
      for (const f of flakes) {
        f.y += f.speed;
        if (f.y > height + 20) {
          f.y = -20;
          f.x = Math.random() * width;
        }
      }
      raf = window.requestAnimationFrame(step);
    };

    resize();
    window.addEventListener("resize", resize);

    if (reduced) {
      // Neige statique — aucun mouvement, aucune boucle
      draw(0);
    } else {
      raf = window.requestAnimationFrame(step);
      const onVisibility = () => {
        if (document.hidden) {
          window.cancelAnimationFrame(raf);
        } else {
          raf = window.requestAnimationFrame(step);
        }
      };
      document.addEventListener("visibilitychange", onVisibility);
      return () => {
        window.cancelAnimationFrame(raf);
        document.removeEventListener("visibilitychange", onVisibility);
        window.removeEventListener("resize", resize);
      };
    }
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[45]"
    />
  );
}
