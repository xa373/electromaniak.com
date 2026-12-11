"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ChevronDown } from "lucide-react";

/**
 * « La collection en orbite » — scène scrollytelling ÉPINGLÉE.
 *
 * Principe : un conteneur haut de 210 vh (260 vh sur desktop) contient
 * une scène `sticky top-0 h-[100svh] overflow-hidden`. La progression
 * du scroll DANS le conteneur (offset « start start → end end ») pilote
 * toute la mise en scène — le fond reste TRANSPARENT : la scène
 * ambiante (AmbientScene, fixed z-0) continue de transparaître derrière.
 *
 * Au fil du scroll :
 *   • l'IMPERATOR détouré pivote (rotateY −18° → +16°), grossit
 *     (scale 0.82 → 1.08) et dérive légèrement — perspective 1100 px ;
 *   • son ombre de contact au sol suit l'échelle ;
 *   • deux satellites (bureau PC RGB à gauche, plan profond, et cockpit
 *     space-capsule à droite, plan médian) dérivent VERTICALEMENT à
 *     l'opposé du produit (desktop uniquement) ;
 *   • un halo cramoisi monte puis redescend (0 → 0.16 → 0) ;
 *   • un filet or au sol s'étend (scaleX 30 % → 85 %) — le sol approche ;
 *   • six orbes locaux dérivent à des vitesses individuelles ;
 *   • à partir de 80 % de progression, une pilule fantôme (verre dépoli)
 *     apparaît — LE SEUL texte de la scène — lien réel vers #vedette,
 *     focusable au clavier (visibility pilotée : hors tab-order tant
 *     qu'elle est invisible).
 *
 * Sobriété : transform/opacity UNIQUEMENT ; will-change réservé aux
 * trois nœuds détourés ; positions déterministes (hydratation stable) ;
 * prefers-reduced-motion → rendu STATIQUE (aucune valeur pilotée, la
 * scène s'affiche assemblée, la pilule reste cliquable).
 */

/** Orbes locaux — positions/vitesses fixes, une vitesse de parallaxe
    individuelle (from → to sur la progression). */
const ORBS = [
  { x: 10, y: 18, size: 16, variant: "or", from: 36, to: -52, dur: 12, delay: -3, tw: 7 },
  { x: 86, y: 22, size: 12, variant: "rouge", from: -28, to: 46, dur: 10, delay: -5, tw: 6 },
  { x: 22, y: 74, size: 10, variant: "blanc", from: 48, to: -36, dur: 9, delay: -1.5, tw: 8 },
  { x: 74, y: 70, size: 18, variant: "or", from: -40, to: 30, dur: 13, delay: -7, tw: 9 },
  { x: 38, y: 12, size: 9, variant: "blanc", from: 26, to: -44, dur: 11, delay: -4, tw: 5 },
  { x: 60, y: 84, size: 12, variant: "rouge", from: 34, to: -50, dur: 14, delay: -2.4, tw: 7.5 },
] as const;

/** Un orbe : parallaxe scroll (motion) + flottaison CSS (.showcase-orb). */
function ShowcaseOrb({
  orb,
  progress,
}: {
  orb: (typeof ORBS)[number];
  progress: MotionValue<number>;
}) {
  const y = useTransform(progress, [0, 1], [orb.from, orb.to]);
  return (
    <motion.div
      aria-hidden="true"
      className="absolute"
      style={{ left: `${orb.x}%`, top: `${orb.y}%`, y }}
    >
      <span
        className={`showcase-orb showcase-orb--${orb.variant}`}
        style={
          {
            width: orb.size,
            height: orb.size,
            "--showcase-float-d": `${orb.dur}s`,
            "--showcase-float-delay": `${orb.delay}s`,
            "--showcase-tw-d": `${orb.tw}s`,
          } as React.CSSProperties
        }
      />
    </motion.div>
  );
}

export function ScrollShowcase() {
  const containerRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();

  // Desktop uniquement pour les satellites + amplitudes de rotation.
  // État initial false (SSR/mobile-first) → aucun mismatch d'hydratation.
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Progression du scroll DANS le conteneur, lissée (stiffness 90 /
  // damping 26) : la scène répond avec une inertie premium.
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 26 });

  // Produit central — rotation : pleine sur desktop, moitié sur mobile.
  const rotateY = useTransform(progress, [0, 1], isDesktop ? [-18, 16] : [-9, 8]);
  const scale = useTransform(progress, [0, 1], [0.82, 1.08]);
  const x = useTransform(progress, [0, 1], isDesktop ? [-14, 10] : [-7, 5]);

  // Indices de profondeur.
  const glow = useTransform(progress, [0, 0.5, 1], [0, 0.16, 0]);
  const floor = useTransform(progress, [0, 1], [0.3, 0.85]);
  const floorOpacity = useTransform(progress, [0, 0.3, 1], [0, 0.5, 0.85]);
  const shadowOpacity = useTransform(progress, [0, 0.25, 1], [0.25, 0.5, 0.6]);

  // Satellites — dérive verticale OPPOSÉE au produit ; le plan profond
  // (bureau, gauche) bouge moins que le plan médian (capsule, droite).
  const satLeftY = useTransform(progress, [0, 1], [44, -58]);
  const satLeftRot = useTransform(progress, [0, 1], [-8, 8]);
  const satRightY = useTransform(progress, [0, 1], [-62, 70]);
  const satRightRot = useTransform(progress, [0, 1], [7, -7]);

  // Pilule finale — apparait après 80 % ; visibility pilote le tab-order.
  const pillOpacity = useTransform(progress, [0.8, 0.92], [0, 1]);
  const pillVisibility = useTransform(progress, (v) =>
    v > 0.8 ? ("visible" as const) : ("hidden" as const)
  );
  const pillPointer = useTransform(progress, (v) =>
    v > 0.85 ? ("auto" as const) : ("none" as const)
  );

  /* ——— Rendu statique (prefers-reduced-motion) — même scène, assemblée,
     sans aucune valeur pilotée par le scroll ; la pilule reste un vrai
     lien focusable. ——— */
  if (reduced) {
    return (
      <section
        ref={containerRef}
        className="relative h-[210vh] md:h-[260vh]"
      >
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <h2 className="sr-only">La collection ElectroManiak en scène</h2>

          {/* Filet or au sol — pose finale */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-[62%] w-[min(70vw,900px)] -translate-x-1/2"
          >
            <div className="showcase-floor-line h-px w-full opacity-80" />
          </div>

          {/* Satellites statiques (desktop uniquement) */}
          {isDesktop && (
            <>
              <div
                aria-hidden="true"
                className="absolute left-[5%] top-[30%] hidden md:block"
                style={{ opacity: 0.55 }}
              >
                <Image
                  src="/images/cutouts/bureau-pc-rgb.webp"
                  alt=""
                  width={1024}
                  height={1024}
                  sizes="(min-width: 768px) 22vw"
                  quality={75}
                  className="h-[min(30vh,300px)] w-auto"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute right-[5%] top-[36%] hidden md:block"
                style={{ opacity: 0.7 }}
              >
                <Image
                  src="/images/cutouts/cockpit-space-capsule.webp"
                  alt=""
                  width={1024}
                  height={1024}
                  sizes="(min-width: 768px) 20vw"
                  quality={75}
                  className="h-[min(26vh,260px)] w-auto"
                />
              </div>
            </>
          )}

          {/* Produit central — pose finale */}
          <div className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2">
            <Image
              src="/images/cutouts/imperator.webp"
              alt="Cockpit gaming IMPERATOR — la collection ElectroManiak en scène"
              width={742}
              height={923}
              sizes="(min-width: 768px) 40vw, 78vw"
              quality={75}
              className="h-[min(52vh,520px)] w-auto"
            />
          </div>

          {/* Ombre de contact — pose finale */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-[calc(46%+min(27vh,270px))] w-[min(36vh,360px)] -translate-x-1/2"
          >
            <div className="showcase-contact-shadow h-[26px] w-full" />
          </div>

          {/* Pilule finale — visible en statique */}
          <div className="absolute inset-x-0 bottom-[8%] flex justify-center">
            <a
              href="#vedette"
              className="showcase-pill inline-flex items-center gap-2"
            >
              Découvrir la collection
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={containerRef}
      className="relative h-[210vh] md:h-[260vh]"
    >
      {/* ——— Scène épinglée : plein écran, fond transparent ——— */}
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Titre invisible — la scène reste référencée sans ajouter de
            texte visible (exigence « épuré »). */}
        <h2 className="sr-only">La collection ElectroManiak en scène</h2>

        {/* Halo cramoisi — 0 → 0.16 → 0 sur la progression */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[80vmin] w-[80vmin] -translate-x-1/2 -translate-y-1/2"
        >
          <motion.div
            className="h-full w-full rounded-full"
            style={{
              opacity: glow,
              background:
                "radial-gradient(circle, rgba(232,50,60,0.32) 0%, rgba(232,50,60,0.1) 42%, rgba(232,50,60,0) 70%)",
            }}
          />
        </div>

        {/* Orbes locaux — profondeurs individuelles */}
        {ORBS.map((orb) => (
          <ShowcaseOrb key={`${orb.x}-${orb.y}`} orb={orb} progress={progress} />
        ))}

        {/* Filet or au sol — scaleX 30 % → 85 % (le sol approche) */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[62%] w-[min(70vw,900px)] -translate-x-1/2"
        >
          <motion.div
            className="showcase-floor-line h-px w-full"
            style={{ scaleX: floor, opacity: floorOpacity }}
          />
        </div>

        {/* Satellite gauche — bureau PC RGB, plan PROFOND (lent, discret) */}
        {isDesktop && (
          <div
            aria-hidden="true"
            className="absolute left-[5%] top-[30%] hidden md:block"
          >
            <motion.div
              className="will-change-transform"
              style={{
                y: satLeftY,
                rotateY: satLeftRot,
                scale: 0.55,
                opacity: 0.55,
                transformPerspective: 1100,
              }}
            >
              <Image
                src="/images/cutouts/bureau-pc-rgb.webp"
                alt=""
                width={1024}
                height={1024}
                sizes="(min-width: 768px) 22vw"
                quality={75}
                className="h-[min(30vh,300px)] w-auto"
              />
            </motion.div>
          </div>
        )}

        {/* Satellite droit — cockpit space-capsule, plan MÉDIAN */}
        {isDesktop && (
          <div
            aria-hidden="true"
            className="absolute right-[5%] top-[36%] hidden md:block"
          >
            <motion.div
              className="will-change-transform"
              style={{
                y: satRightY,
                rotateY: satRightRot,
                scale: 0.68,
                opacity: 0.7,
                transformPerspective: 1100,
              }}
            >
              <Image
                src="/images/cutouts/cockpit-space-capsule.webp"
                alt=""
                width={1024}
                height={1024}
                sizes="(min-width: 768px) 20vw"
                quality={75}
                className="h-[min(26vh,260px)] w-auto"
              />
            </motion.div>
          </div>
        )}

        {/* Ombre de contact au sol — suit l'échelle du produit */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[calc(46%+min(27vh,270px))] w-[min(36vh,360px)] -translate-x-1/2"
        >
          <motion.div
            className="showcase-contact-shadow h-[26px] w-full"
            style={{ scaleX: scale, opacity: shadowOpacity }}
          />
        </div>

        {/* Produit central — pivot 3D de la scène. will-change ONLY ici
            et sur les deux satellites (exigence perf). */}
        <div className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2">
          <motion.div
            className="will-change-transform"
            style={{
              rotateY,
              scale,
              x,
              transformPerspective: 1100,
            }}
          >
            <Image
              src="/images/cutouts/imperator.webp"
              alt="Cockpit gaming IMPERATOR — la collection ElectroManiak en scène"
              width={742}
              height={923}
              sizes="(min-width: 768px) 40vw, 78vw"
              quality={75}
              loading="lazy"
              className="h-[min(52vh,520px)] w-auto"
              draggable={false}
            />
          </motion.div>
        </div>

        {/* Pilule finale — LE SEUL texte de la scène : lien réel vers
            #vedette (focusable), révélé à partir de 80 % de progression. */}
        <div className="absolute inset-x-0 bottom-[8%] flex justify-center">
          <motion.a
            href="#vedette"
            className="showcase-pill inline-flex items-center gap-2"
            style={{
              opacity: pillOpacity,
              visibility: pillVisibility,
              pointerEvents: pillPointer,
            }}
          >
            Découvrir la collection
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </motion.a>
        </div>
      </div>
    </section>
  );
}
