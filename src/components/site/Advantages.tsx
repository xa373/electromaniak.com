"use client";

import { MessageCircle, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { advantages } from "@/data/content";
import { useTilt3D } from "@/hooks/use-tilt-3d";
import { Reveal } from "./Reveal";

const ICONS = {
  truck: Truck,
  shield: ShieldCheck,
  rotate: RotateCcw,
  message: MessageCircle,
} as const;

/** S11 — Avantages « Pourquoi choisir ElectroManiak » (blanc, #avantages). */
export function Advantages() {
  return (
    <section
      id="avantages"
      aria-label="Pourquoi choisir ElectroManiak — avantages"
      className="py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.3em] text-neon">
          Avantages
        </p>
        <h2 className="mt-3 text-center text-3xl font-bold text-foreground md:text-4xl">
          Pourquoi choisir ElectroManiak
        </h2>

        {/* Cartes avantages — révélation une fois, stagger par colonne
            (modulo 4) ; h-full conserve l'égalité des hauteurs. */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {advantages.map((adv, i) => {
            const Icon = ICONS[adv.icon];
            return (
              <Reveal key={adv.title} className="h-full" delay={(i % 4) * 0.06}>
                <AdvantageCard adv={adv} icon={Icon} />
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** Carte avantage — tilt 3D « spotlight » au pointeur (sobre, tactile épargné). */
function AdvantageCard({
  adv,
  icon: Icon,
}: {
  adv: (typeof advantages)[number];
  icon: (typeof ICONS)[keyof typeof ICONS];
}) {
  const tiltRef = useTilt3D<HTMLArticleElement>(5);
  return (
    <article
      ref={tiltRef}
      className="glass-card tilt-host relative h-full p-6"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-neon/15">
        <Icon className="h-6 w-6 text-neon" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-foreground">
        {adv.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-foreground/60">
        {adv.text}
      </p>
      <span
        aria-hidden="true"
        className="tilt-glare pointer-events-none absolute inset-0 rounded-[inherit]"
      />
    </article>
  );
}
