"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Reveal — apparition douce au défilement (une seule fois), réutilisable.
 *
 * Enveloppe ses enfants dans un `motion.div` qui se révèle en montant
 * légèrement (y 26 px → 0) avec une très légère rotation 3D (rotateX
 * 3° → 0, perspective 800 px portée par la transform elle-même via
 * `transformPerspective`) quand il entre dans le champ de vision.
 *
 * USAGE : toujours en WRAPPER autour de l'élément décoré — jamais sur le
 * même élément — pour ne pas écraser les transforms inline existants
 * (tilt 3D `useTilt3D`, flottement `voucher-float`, etc.).
 *
 * VOLONTAirement sobre : `once: true` (l'animation ne rejoue jamais au
 * retour du scroll), marge basse de −12 % (la révélation démarre quand
 * l'élément est réellement entré dans le regard), ease `cubic-bezier
 * (0.22, 1, 0.36, 1)` — décélération premium, non intrusive.
 *
 * ACCESSIBILITÉ : sous prefers-reduced-motion, les enfants sont rendus
 * nus (aucune animation, aucun style initial cachant le contenu).
 */

/** Courbe de décélération partagée — même signature que le héros. */
const REVEAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface RevealProps {
  /** Contenu à révéler (carte, bloc…). */
  children: ReactNode;
  /** Décalage d'apparition en secondes — pour les effets stagger. */
  delay?: number;
  /** Classes du wrapper (ex. « h-full » dans une grille étirée). */
  className?: string;
}

export function Reveal({ children, delay = 0, className }: RevealProps) {
  const reduced = useReducedMotion();

  // prefers-reduced-motion : aucun voile, contenu immédiatement visible.
  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      style={{ transformPerspective: 800 }}
      initial={{ opacity: 0, y: 26, rotateX: 3 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.65, ease: REVEAL_EASE, delay }}
    >
      {children}
    </motion.div>
  );
}
