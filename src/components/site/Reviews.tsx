import { BadgeCheck, Star } from "lucide-react";
import { reviews, reviewsSummary } from "@/data/content";

function Stars({ count }: { count: number }) {
  return (
    <span
      className="flex items-center gap-0.5"
      role="img"
      aria-label={`${count} étoiles sur 5`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={`h-4 w-4 ${
            i <= count
              ? "fill-neon text-neon"
              : "fill-arena/10 text-arena/10"
          }`}
        />
      ))}
    </span>
  );
}

/** S12 — Avis clients (blanc cassé, #avis). */
export function Reviews() {
  return (
    <section
      id="avis"
      aria-label="Avis clients ElectroManiak"
      className="border-y border-arena/[0.06] bg-[#F7F7F4] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.3em] text-neon-dark">
          Avis clients
        </p>
        <h2 className="mt-3 text-center text-3xl font-bold text-arena md:text-4xl">
          Ils ont adopté ElectroManiak
        </h2>

        {/* Note moyenne */}
        <div className="mt-8 flex flex-col items-center gap-2">
          <p className="text-5xl font-semibold text-neon-dark md:text-6xl">
            {reviewsSummary.score}
            <span className="ml-1 text-lg font-normal text-foreground/45">/5</span>
          </p>
          <Stars count={5} />
          <p className="text-sm text-foreground/55">{reviewsSummary.count}</p>
        </div>

        {/* Cartes d'avis */}
        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {reviews.map((review) => (
            <article key={`${review.name}-${review.product}`} className="glass-card flex flex-col p-6">
              <header className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-arena">
                    {review.name} — {review.city}
                  </p>
                  <p className="mt-0.5 text-xs text-neon-dark">
                    {review.product}
                  </p>
                </div>
                <Stars count={review.stars} />
              </header>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-foreground/65">
                {review.text}
              </p>
              <footer className="mt-5 flex items-center gap-2 border-t border-arena/10 pt-4">
                <BadgeCheck
                  className="h-4 w-4 text-neon-dark"
                  aria-hidden="true"
                />
                <span className="text-xs font-medium text-foreground/55">
                  Achat vérifié
                </span>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
