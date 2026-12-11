"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import type { ReactNode } from "react";

/**
 * ParallaxFigure — wrapper générique de parallaxe pour les PHOTOS.
 *
 * Écoute la progression de l'élément dans le viewport (offset
 * « start end → end start »), lisse la valeur (spring stiffness 90 /
 * damping 26) et applique au wrapper :
 *   • un glissement vertical ±34 px × `depth` ;
 *   • une rotation X ±3° (perspective 1000 px portée par la transform
 *     via `transformPerspective`) — la photo « s'assoit » dans la page.
 *
 * transform/opacity UNIQUEMENT (aucun layout). Réduit le mouvement :
 * sous prefers-reduced-motion, l'image est rendue nue (aucun wrapper
 * animé) — même DOM visuel, zéro mouvement.
 *
 * Deux modes :
 *   • mode image : passer src/width/height (+ sizes, quality, priority)
 *     — le composant rend le next/image lui-même ;
 *   • mode composition : passer `children` (ex. <ProductImage/>) — le
 *     wrapper n'apporte QUE la parallaxe, le contenu reste maître de
 *     son rendu et de ses états (fallback, onError…).
 *
 * ANTI-CONFLIT : ne JAMAIS poser sur le même élément qu'un tilt 3D ou
 * un Reveal — ParallaxFigure est toujours la couche la plus interne
 * (Reveal > carte > figure), chaque transform reste sur son nœud.
 */

interface ParallaxFigureProps {
  /** Source de l'image (mode image — ignoré si `children`). */
  src?: string;
  /** Texte alternatif (mode image). */
  alt?: string;
  /** Dimensions intrinsèques (mode image) — aucun CLS. */
  width?: number;
  height?: number;
  /** Responsive sizes next/image (mode image). */
  sizes?: string;
  /** Classes appliquées à l'Image interne (mode image). */
  className?: string;
  /** Classes du wrapper motion (contexte de taille du parent). */
  wrapperClassName?: string;
  /** Amplitude : ±34 px × depth (0.6 = subtil, 1 = standard). */
  depth?: number;
  /** Priorité de chargement next/image (mode image). */
  priority?: boolean;
  /** Qualité next/image (défaut 75 — valeur configurée dans next.config, 80 émettrait un avertissement). */
  quality?: number;
  /** Contenu libre (mode composition) rendu à la place du <Image>. */
  children?: ReactNode;
  /** Suringrossage constant du wrapper (0.12 = +12 %) — indispensable
      quand l'image est object-cover DANS un cadre overflow-hidden :
      la parallaxe glisse la photo sans jamais découvrir un bord vide. */
  bleed?: number;
}

export function ParallaxFigure({
  src,
  alt = "",
  width,
  height,
  sizes,
  className,
  wrapperClassName,
  depth = 1,
  priority = false,
  quality = 75,
  children,
  bleed = 0,
}: ParallaxFigureProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  // Lissage — la photo suit le scroll avec une inertie premium.
  const progress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    mass: 0.6,
  });
  const amplitude = 34 * depth;
  const y = useTransform(progress, [0, 1], [amplitude, -amplitude]);
  const rotateX = useTransform(progress, [0, 1], [3, -3]);
  // Bleed — scale CONSTANT du wrapper (composé par framer avec y/rotateX).
  const bleedScale = 1 + bleed;

  // Contenu unique pour les deux branches (pas d'assertion non-null).
  const content =
    children ??
    (src && width && height ? (
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        quality={quality}
        priority={priority}
        className={className}
        draggable={false}
      />
    ) : null);

  // prefers-reduced-motion : image nue, aucun mouvement (le bleed reste
  // appliqué — c'est un cadrage, pas une animation). Le wrapper est
  // TOUJOURS `relative` : il sert de cible useScroll (framer exige un
  // conteneur positionné) sans décaler le flux.
  if (reduced) {
    return (
      <div
        className={`relative ${wrapperClassName ?? ""}`}
        style={bleed > 0 ? { transform: `scale(${bleedScale})` } : undefined}
      >
        {content}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      className={`relative ${wrapperClassName ?? ""}`}
      style={
        bleed > 0
          ? { y, rotateX, transformPerspective: 1000, scale: bleedScale }
          : { y, rotateX, transformPerspective: 1000 }
      }
    >
      {content}
    </motion.div>
  );
}
