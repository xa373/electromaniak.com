"use client";

import { useState } from "react";

/**
 * Photo produit détourée — object-contain, SANS cadre ni ombre.
 * Si l'image est absente du fichier de données ou introuvable (404),
 * affiche un panneau dégradé dérivé de la couleur de la variante :
 * l'intégration de vraies photos AliExpress ne demandera QUE
 * l'ajout du chemin `image` dans src/data/products.ts.
 */
export function ProductImage({
  src,
  alt,
  hex = "#2EE86E",
  label,
  className = "",
  size = "lg",
}: {
  src?: string;
  alt: string;
  hex?: string;
  /** Texte du monogramme de repli (ex : nom de variante) */
  label?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const [failed, setFailed] = useState(false);
  const [prevSrc, setPrevSrc] = useState(src);

  // Réinitialise l'état d'erreur si le chemin change (imports futurs) —
  // ajustement d'état pendant le rendu (pattern React recommandé).
  if (src !== prevSrc) {
    setPrevSrc(src);
    setFailed(false);
  }

  const showFallback = !src || failed;
  const initial = (label?.trim()?.[0] ?? "A").toUpperCase();
  const ghostSize =
    size === "sm" ? "text-4xl" : size === "md" ? "text-6xl" : "text-8xl md:text-9xl";

  if (showFallback) {
    return (
      <div
        aria-label={alt}
        role="img"
        className={`relative flex items-center justify-center overflow-hidden ${className}`}
        style={{
          background: `radial-gradient(85% 85% at 50% 42%, ${hex}33 0%, ${hex}14 55%, transparent 100%)`,
        }}
      >
        {/* Halo doux de la couleur variante */}
        <div
          aria-hidden="true"
          className="absolute inset-8 rounded-full blur-3xl opacity-30"
          style={{ background: hex }}
        />
        {/* Monogramme du produit */}
        <span
          aria-hidden="true"
          className={`relative select-none font-light tracking-tight ${ghostSize}`}
          style={{ color: hex, textShadow: `0 2px 40px ${hex}55` }}
        >
          {initial}
        </span>
        {/* Socle discret */}
        <div
          aria-hidden="true"
          className="absolute bottom-[12%] left-1/2 h-2 w-[46%] -translate-x-1/2 rounded-full blur-md opacity-40"
          style={{ background: hex }}
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-contain ${className}`}
    />
  );
}
