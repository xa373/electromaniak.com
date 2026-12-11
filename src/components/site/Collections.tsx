"use client";

import { ArrowRight } from "lucide-react";
import { useTilt3D } from "@/hooks/use-tilt-3d";
import { Reveal } from "./Reveal";
import { ParallaxFigure } from "./ParallaxFigure";

/**
 * S1b — Collections (#collections) : les trois cartes catégories du pack
 * visuel Noël 2026 (scènes showroom givrées, sans texte incrusté).
 * Cockpits / Bureaux / Mobilier — chaque carte renvoie vers sa section.
 */

const COLLECTIONS = [
  {
    src: "/images/collections/cockpits-gaming.webp",
    alt: "Cockpit gaming IMPERATOR présenté sur un socle lumineux au milieu d'un showroom de Noël",
    title: "Cockpits Gaming",
    text: "Stations immersive haut de gamme — l'expérience de jeu totale.",
    href: "#vedette",
  },
  {
    src: "/images/collections/bureaux-gaming.webp",
    alt: "Bureau gaming avec triple écran incurvé, PC RGB et sapin givré en arrière-plan",
    title: "Bureaux Gaming",
    text: "Bureaux PC intégrés et tables e-sport, pensés pour durer.",
    href: "#bureau-rgb",
  },
  {
    src: "/images/collections/mobilier-gaming.webp",
    alt: "Fauteuil gaming premium dans un salon aménagé avec meuble TV et décor de Noël",
    title: "Mobilier Gaming",
    text: "Fauteuils, capsules et rangements qui habillent votre espace.",
    href: "#boutique",
  },
] as const;

function CollectionCard({
  item,
}: {
  item: (typeof COLLECTIONS)[number];
}) {
  const tiltRef = useTilt3D<HTMLAnchorElement>(5);
  return (
    <a
      ref={tiltRef}
      href={item.href}
      aria-label={`Découvrir la collection ${item.title}`}
      className="glass-card tilt-host group relative block overflow-hidden rounded-2xl"
    >
      <div className="relative aspect-square overflow-hidden">
        {/* Parallaxe SUBTLE (depth 0.6 → ±20px) sur la photo interne —
            les transforms restent séparés : Reveal (wrapper) > tilt
            (ancre) > parallaxe (figure). Le bleed 12 % du wrapper évite
            tout liseré vide quand la photo glisse dans son cadre. */}
        <ParallaxFigure
          src={item.src}
          alt={item.alt}
          width={716}
          height={724}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          depth={0.6}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
          wrapperClassName="h-full w-full"
          bleed={0.12}
        />
        {/* Voile de lisibilité — dégradé bas obsidienne */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0C0F]/92 via-[#0B0C0F]/25 to-transparent"
        />
        {/* Liseré champagne au survol */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl border border-white/10 transition-colors duration-300 group-hover:border-gold/50"
        />
        <span
          aria-hidden="true"
          className="tilt-glare pointer-events-none absolute inset-0 rounded-2xl"
        />
      </div>

      <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
        <h3 className="text-lg font-bold text-white md:text-xl">
          {item.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-white/70 md:text-[13px]">
          {item.text}
        </p>
        <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gold transition-transform duration-300 group-hover:translate-x-0.5">
          Découvrir
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </a>
  );
}

export function Collections() {
  return (
    <section
      id="collections"
      aria-label="Collections ElectroManiak — cockpits, bureaux et mobilier gaming"
      className="relative py-16 lg:py-20"
    >
      {/* Halo de neige très discret — continuité avec la vitrine */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(46% 40% at 50% 0%, rgba(184, 221, 255, 0.05) 0%, rgba(184, 221, 255, 0) 70%)",
        }}
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neon">
              01 — Collections
            </p>
            <h2 className="mt-3 text-3xl font-bold text-foreground md:text-4xl">
              La vitrine, en trois univers
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-foreground/60">
            Cockpits, bureaux et mobilier : chaque univers est présenté comme
            en boutique — composé, éclairé, prêt à installer chez vous.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {/* Révélation au défilement — stagger 0 / 0.08 / 0.16 s, une seule
              fois. Reveal ENVELOPPE la carte : le tilt 3D garde son inline
              transform sur l'élément ancre, sans conflit. */}
          {COLLECTIONS.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.08}>
              <CollectionCard item={item} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
