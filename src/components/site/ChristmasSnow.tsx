"use client";

import { useEffect, useRef } from "react";

/**
 * Édition Noël — voile animé au-dessus du site (neige + cadeaux + étoiles).
 *
 * Canvas plein écran, pointer-events-none (jamais bloquant), rendu
 * optimisé : densité calculée sur la surface, boucle requestAnimationFrame
 * suspendue quand l'onglet est masqué, respect de prefers-reduced-motion
 * (neige statique, sans animation).
 *
 * flocons : cœur blanc + halo ardoisé → visibles sur fond blanc ET sombre.
 * cadeaux : petits paquets emballés (rouge sapin / vert pin / or) qui
 *           descendent en tournant — les prix « tombent comme des cadeaux ».
 * étoiles : scintillements dorés discrets.
 *
 * Activé uniquement avec html.xmas (le composant n'est monté que si
 * l'édition Noël est active — voir page.tsx).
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
}

interface Gift {
  x: number;
  y: number;
  size: number;
  speed: number;
  rot: number;
  rotSpeed: number;
  swayAmp: number;
  phase: number;
  body: string;
  ribbon: string;
}

interface Spark {
  x: number;
  y: number;
  r: number;
  phase: number;
  freq: number;
}

const GIFT_COLORS: Array<{ body: string; ribbon: string }> = [
  { body: "#A41623", ribbon: "#F3D98B" }, // rouge cadeau / or
  { body: "#1D6B3C", ribbon: "#F7ECC8" }, // vert sapin / ivoire
  { body: "#C9A227", ribbon: "#7A0F1C" }, // or / rouge profond
];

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
    let lastSpawn = 0;
    const flakes: Flake[] = [];
    const gifts: Gift[] = [];
    const sparks: Spark[] = [];

    const seed = () => {
      const area = width * height;
      const count = Math.min(120, Math.max(36, Math.round(area / 16000)));
      flakes.length = 0;
      sparks.length = 0;
      for (let i = 0; i < count; i++) {
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.8 + Math.random() * 2.4,
          speed: 0.35 + Math.random() * 0.85,
          swayAmp: 12 + Math.random() * 30,
          swayFreq: 0.0004 + Math.random() * 0.0009,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.45 + Math.random() * 0.5,
        });
      }
      const sparkCount = Math.round(count / 9);
      for (let i = 0; i < sparkCount; i++) {
        sparks.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.9,
          r: 1 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
          freq: 0.0008 + Math.random() * 0.0016,
        });
      }
      // Quelques cadeaux déjà en vol pour éviter un démarrage à vide
      for (let i = 0; i < 2; i++) spawnGift(true);
    };

    const spawnGift = (anywhere = false) => {
      const c = GIFT_COLORS[Math.floor(Math.random() * GIFT_COLORS.length)];
      gifts.push({
        x: width * 0.08 + Math.random() * width * 0.84,
        y: anywhere ? Math.random() * height * 0.5 : -40,
        size: 13 + Math.random() * 10,
        speed: 0.55 + Math.random() * 0.5,
        rot: (Math.random() - 0.5) * 0.6,
        rotSpeed: (Math.random() - 0.5) * 0.004,
        swayAmp: 10 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
        body: c.body,
        ribbon: c.ribbon,
      });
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
      seed();
    };

    const drawGift = (g: Gift, t: number) => {
      const x = g.x + Math.sin(t * g.swayAmp * 0.001 + g.phase) * g.swayAmp;
      const s = g.size;
      ctx.save();
      ctx.translate(x, g.y);
      ctx.rotate(Math.sin(t * 0.0004 + g.phase) * 0.35 + g.rot);
      ctx.globalAlpha = 0.92;
      // Corps du paquet
      ctx.fillStyle = g.body;
      ctx.beginPath();
      ctx.roundRect(-s / 2, -s / 2, s, s, 2.5);
      ctx.fill();
      // Ruban vertical + horizontal
      ctx.fillStyle = g.ribbon;
      ctx.fillRect(-s / 6, -s / 2, s / 3, s);
      ctx.fillRect(-s / 2, -s / 6, s, s / 3);
      // Nœud — deux boucles
      ctx.strokeStyle = g.ribbon;
      ctx.lineWidth = Math.max(1.4, s / 12);
      ctx.beginPath();
      ctx.arc(-s / 6, -s / 2 - 2.2, s / 5.2, Math.PI * 0.9, Math.PI * 1.9);
      ctx.arc(s / 6, -s / 2 - 2.2, s / 5.2, Math.PI * 1.1, Math.PI * 2.1);
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      const wind = Math.sin(t * 0.00022) * 0.45;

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

      // Flocons — halo ardoisé (visible sur fond blanc) + cœur blanc (sur fond sombre)
      for (const f of flakes) {
        const x = f.x + Math.sin(t * f.swayFreq + f.phase) * f.swayAmp + wind * 14;
        const wrapped = ((x % (width + 60)) + width + 60) % (width + 60) - 30;
        ctx.beginPath();
        const halo = ctx.createRadialGradient(wrapped, f.y, 0, wrapped, f.y, f.r * 3.4);
        halo.addColorStop(0, `rgba(148, 160, 178, ${f.alpha * 0.5})`);
        halo.addColorStop(1, "rgba(148, 160, 178, 0)");
        ctx.fillStyle = halo;
        ctx.arc(wrapped, f.y, f.r * 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(wrapped, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Cadeaux — max 4 simultanés, spawn espacé 4 à 8 s
      if (t - lastSpawn > 4000 + Math.random() * 4000 && gifts.length < 4) {
        spawnGift();
        lastSpawn = t;
      }
      for (let i = gifts.length - 1; i >= 0; i--) {
        const g = gifts[i];
        g.y += g.speed;
        g.rot += g.rotSpeed;
        if (g.y > height + 50) gifts.splice(i, 1);
        else drawGift(g, t);
      }
    };

    const step = (t: number) => {
      draw(t);
      for (const f of flakes) {
        f.y += f.speed;
        if (f.y > height + 8) {
          f.y = -8;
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
