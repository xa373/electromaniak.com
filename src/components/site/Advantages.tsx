import { MessageCircle, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { advantages } from "@/data/content";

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
      className="bg-white py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.3em] text-neon-dark">
          Avantages
        </p>
        <h2 className="mt-3 text-center text-3xl font-bold text-arena md:text-4xl">
          Pourquoi choisir ElectroManiak
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {advantages.map((adv) => {
            const Icon = ICONS[adv.icon];
            return (
              <article key={adv.title} className="glass-card p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-neon/15">
                  <Icon className="h-6 w-6 text-neon-dark" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-arena">
                  {adv.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/60">
                  {adv.text}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
