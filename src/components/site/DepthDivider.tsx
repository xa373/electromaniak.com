"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "framer-motion";

/**
 * DepthDivider — bande décorative inter-sections (« scènes de
 * profondeur »). Aucun texte, aucun CTA : PUR décor 3D CSS qui fait
 * respirer la page entre deux chapitres, fond transparent (la scène
 * ambiante continue derrière).
 *
 * Vie de la scène :
 *   • parallaxe scroll — chaque objet dérive verticalement à sa propre
 *     vitesse (progression de la bande dans le viewport, offset
 *     « start end → end start », lissée au spring) ;
 *   • réactivité VELOCITÉ — la vitesse globale de défilement (useScroll
 *     → useVelocity → useSpring) incline légèrement le calque des
 *     objets (skewY ±1.8°, rotateZ ∓1.4°) : la scène « vit » quand
 *     l'utilisateur accélère, se redresse quand il s'arrête ;
 *   • animations CSS propres aux objets (rotation des cubes, flottement
 *     des boules, rotation de l'anneau — voir bloc « Scènes de
 *     profondeur » dans globals.css), tuées sous reduced-motion.
 *
 * transform/opacity UNIQUEMENT ; tout est aria-hidden + pointer-events
 * none (la section ne capte jamais rien) ; positions déterministes.
 *
 * Variantes :
 *   a) 3 cubes cadeau (rouge / vert / pois) + 3 boules + anneau d'or ;
 *   b) 2 cubes + satellite détouré space-capsule-nightstand + 4 boules ;
 *   c) satellite détouré bureau-pc-tiroir + 2 cubes + anneau d'or.
 */

type Variant = "a" | "b" | "c";

interface CubeCfg {
  x: number;
  y: number;
  size: number;
  face: "rouge" | "vert" | "pois" | "bonbon";
  dur: number;
  delay: number;
  speed: number;
}
interface OrnCfg {
  x: number;
  y: number;
  size: number;
  variant: "rouge" | "vert" | "pois-rouge" | "pois-vert";
  dur: number;
  delay: number;
  speed: number;
}
interface SatCfg {
  x: number;
  y: number;
  h: number;
  src: string;
  opacity: number;
  speed: number;
}

const CONFIG: Record<
  Variant,
  {
    cubes: CubeCfg[];
    ornaments: OrnCfg[];
    ring?: { x: number; y: number; size: number; dur: number; speed: number };
    satellite?: SatCfg;
  }
> = {
  a: {
    cubes: [
      { x: 16, y: 26, size: 64, face: "rouge", dur: 22, delay: 0, speed: 1.15 },
      { x: 79, y: 60, size: 50, face: "vert", dur: 27, delay: -8, speed: 0.8 },
      { x: 64, y: 18, size: 44, face: "pois", dur: 19, delay: -14, speed: 1.35 },
    ],
    ornaments: [
      { x: 30, y: 66, size: 40, variant: "rouge", dur: 8.5, delay: 0, speed: 1 },
      { x: 86, y: 28, size: 32, variant: "vert", dur: 10, delay: -3, speed: 0.7 },
      { x: 47, y: 76, size: 28, variant: "pois-rouge", dur: 7.5, delay: -5, speed: 1.2 },
    ],
    ring: { x: 42, y: 46, size: 300, dur: 26, speed: 0.6 },
  },
  b: {
    cubes: [
      { x: 12, y: 36, size: 54, face: "rouge", dur: 24, delay: -4, speed: 0.95 },
      { x: 72, y: 64, size: 46, face: "bonbon", dur: 21, delay: -11, speed: 1.25 },
    ],
    ornaments: [
      { x: 7, y: 68, size: 30, variant: "vert", dur: 9, delay: -2, speed: 0.9 },
      { x: 90, y: 34, size: 34, variant: "pois-vert", dur: 11, delay: -6, speed: 0.75 },
      { x: 36, y: 80, size: 26, variant: "rouge", dur: 8, delay: -1, speed: 1.3 },
      { x: 62, y: 30, size: 30, variant: "pois-rouge", dur: 9.5, delay: -4, speed: 1.1 },
    ],
    satellite: {
      x: 50,
      y: 16,
      h: 170,
      src: "/images/cutouts/space-capsule-nightstand.webp",
      opacity: 0.8,
      speed: 0.7,
    },
  },
  c: {
    cubes: [
      { x: 74, y: 26, size: 56, face: "vert", dur: 25, delay: -7, speed: 0.85 },
      { x: 58, y: 72, size: 44, face: "rouge", dur: 20, delay: -3, speed: 1.2 },
    ],
    ornaments: [
      { x: 90, y: 62, size: 34, variant: "pois-rouge", dur: 10, delay: -2.5, speed: 1 },
      { x: 8, y: 30, size: 30, variant: "rouge", dur: 8.6, delay: -4.5, speed: 0.8 },
    ],
    ring: { x: 32, y: 58, size: 260, dur: 30, speed: 0.7 },
    satellite: {
      x: 20,
      y: 40,
      h: 200,
      src: "/images/cutouts/bureau-pc-tiroir.webp",
      opacity: 0.8,
      speed: 0.65,
    },
  },
};

/** Dérive verticale d'un objet — ±70 px × speed, lissée au spring.
    Reduced-motion : position figée (aucune valeur pilotée). */
function Drift({
  progress,
  reduced,
  speed,
  x,
  y,
  opacity,
  zIndex,
  children,
}: {
  progress: MotionValue<number>;
  reduced: boolean;
  speed: number;
  x: number;
  y: number;
  opacity?: number;
  zIndex?: number;
  children: React.ReactNode;
}) {
  const yMv = useTransform(progress, [0, 1], [70 * speed, -70 * speed]);
  if (reduced) {
    return (
      <div
        aria-hidden="true"
        className="absolute"
        style={{ left: `${x}%`, top: `${y}%`, opacity, zIndex }}
      >
        {children}
      </div>
    );
  }
  return (
    <motion.div
      aria-hidden="true"
      className="absolute"
      style={{ left: `${x}%`, top: `${y}%`, y: yMv, opacity, zIndex }}
    >
      {children}
    </motion.div>
  );
}

/** Cube cadeau — 6 faces habillées, ruban or sur chacune. */
function GiftCube({ cfg }: { cfg: CubeCfg }) {
  const faces = ["front", "back", "right", "left", "top", "bottom"] as const;
  return (
    <div
      className="depth-cube"
      style={
        {
          "--cube": `${cfg.size}px`,
          "--cube-dur": `${cfg.dur}s`,
          "--cube-delay": `${cfg.delay}s`,
        } as React.CSSProperties
      }
    >
      {faces.map((f) => (
        <span
          key={f}
          className={`depth-cube-face depth-cube-face--${f} depth-face-${cfg.face}`}
        >
          <span className="depth-ribbon" />
        </span>
      ))}
    </div>
  );
}

export function DepthDivider({ variant }: { variant: Variant }) {
  const ref = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  const cfg = CONFIG[variant];

  // Parallaxe locale — progression de la BANDE dans le viewport.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 26 });

  // Réactivité VELOCITÉ — vitesse globale du défilement (px/s), lissée,
  // convertie en micro-inclinaisons du calque d'objets.
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const velSpring = useSpring(velocity, { stiffness: 120, damping: 28 });
  const skewY = useTransform(velSpring, [-1800, 1800], [-1.8, 1.8]);
  const rotateZ = useTransform(velSpring, [-1800, 1800], [1.4, -1.4]);

  /* Calque d'objets — incliné par la vitesse (skew/rotate) ; sous
     reduced-motion, un simple div statique sans transformations. */
  const figures = (
    <>
      {cfg.cubes.map((cube) => (
        <Drift
          key={`cube-${cube.x}-${cube.y}`}
          progress={progress}
          reduced={reduced ?? false}
          speed={cube.speed}
          x={cube.x}
          y={cube.y}
        >
          <GiftCube cfg={cube} />
        </Drift>
      ))}

      {cfg.ornaments.map((orn) => (
        <Drift
          key={`orn-${orn.x}-${orn.y}`}
          progress={progress}
          reduced={reduced ?? false}
          speed={orn.speed}
          x={orn.x}
          y={orn.y}
        >
          <span
            className={`depth-orn bauble-sphere bauble-sphere-${orn.variant}`}
            style={
              {
                width: orn.size,
                height: orn.size,
                "--depth-float-d": `${orn.dur}s`,
                "--depth-float-delay": `${orn.delay}s`,
              } as React.CSSProperties
            }
          />
        </Drift>
      ))}

      {cfg.ring && (
        <Drift
          key={`ring-${cfg.ring.x}-${cfg.ring.y}`}
          progress={progress}
          reduced={reduced ?? false}
          speed={cfg.ring.speed}
          x={cfg.ring.x}
          y={cfg.ring.y}
        >
          <div className="depth-ring-wrap -translate-x-1/2 -translate-y-1/2">
            <div
              className="depth-ring"
              style={
                {
                  "--ring": `${cfg.ring.size}px`,
                  "--ring-dur": `${cfg.ring.dur}s`,
                } as React.CSSProperties
              }
            />
          </div>
        </Drift>
      )}

      {/* Satellite détouré — desktop uniquement (dividers plus légers
          sur mobile, exigence perf). */}
      {cfg.satellite && (
        <Drift
          key={`sat-${cfg.satellite.x}-${cfg.satellite.y}`}
          progress={progress}
          reduced={reduced ?? false}
          speed={cfg.satellite.speed}
          x={cfg.satellite.x}
          y={cfg.satellite.y}
          opacity={cfg.satellite.opacity}
        >
          <div className="hidden md:block">
            <Image
              src={cfg.satellite.src}
              alt=""
              width={1024}
              height={1024}
              sizes="(min-width: 768px) 16vw"
              quality={75}
              className="h-auto w-[min(16vw,190px)]"
            />
          </div>
        </Drift>
      )}
    </>
  );

  return (
    <section
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none relative h-[70vh] select-none overflow-hidden md:h-[80vh]"
    >
      {reduced ? (
        <div className="absolute inset-0">{figures}</div>
      ) : (
        <motion.div
          className="absolute inset-0"
          style={{ skewY, rotateZ }}
        >
          {figures}
        </motion.div>
      )}
    </section>
  );
}
