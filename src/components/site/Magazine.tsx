"use client";

import { useState } from "react";
import {
  BookOpen,
  CalendarDays,
  ChevronRight,
  Clock3,
  Lightbulb,
} from "lucide-react";
import { articles } from "@/data/magazine";
import type { Article } from "@/data/magazine";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useMounted } from "@/hooks/use-mounted";

const CATEGORY_STYLES: Record<Article["category"], string> = {
  "Guide d'achat": "bg-gradient-to-r from-neon-dark to-neon text-white",
  Astuces: "bg-neon/15 text-neon-soft border border-neon/40",
  Ergonomie: "bg-arena text-neon-soft",
  Entretien: "bg-white/10 text-foreground border border-white/15",
  Comparatif: "bg-crimson text-white",
  Actualité: "bg-neon text-arena",
  "GTA VI": "bg-gradient-to-r from-crimson via-arena to-neon-dark text-white",
};

/** Dialog lecteur d'article — contenu complet, typographie éditoriale. */
function ArticleReader({ article }: { article: Article }) {
  return (
    <DialogContent
      aria-describedby={undefined}
      className="max-h-[86svh] overflow-y-auto bg-popover sm:max-w-2xl"
    >
      <DialogHeader>
        <div className="flex flex-wrap items-center gap-2 pr-8">
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${CATEGORY_STYLES[article.category]}`}
          >
            {article.category}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground/50">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            {article.date}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground/50">
            <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
            {article.readMinutes} min de lecture
          </span>
        </div>
        <DialogTitle className="text-left text-xl font-bold leading-snug text-foreground md:text-2xl">
          {article.title}
        </DialogTitle>
      </DialogHeader>

      <div className="relative mt-1 overflow-hidden rounded-2xl">
        <img
          src={article.cover}
          alt={article.coverAlt}
          loading="lazy"
          className="h-56 w-full object-cover md:h-72"
        />
      </div>

      <div className="space-y-5 pb-2">
        {article.sections.map((s, i) => (
          <section key={i}>
            {s.heading && (
              <h3 className="mb-2 text-base font-bold text-foreground md:text-lg">
                {s.heading}
              </h3>
            )}
            {s.paragraphs.map((p, j) => (
              <p
                key={j}
                className="text-sm leading-relaxed text-foreground/70 md:text-[0.95rem]"
              >
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>

      <div className="rounded-2xl border border-neon/30 bg-neon/10 p-4">
        <p className="flex items-start gap-2.5 text-sm font-medium leading-relaxed text-neon-soft">
          <Lightbulb
            className="mt-0.5 h-4 w-4 shrink-0 text-neon"
            aria-hidden="true"
          />
          {article.takeaway}
        </p>
      </div>
    </DialogContent>
  );
}

/**
 * S9 — Magazine (#magazine) : guides, astuces et entretien.
 * Section blog 100 % data-driven (src/data/magazine.ts) — SEO + réassurance.
 */
export function Magazine() {
  const mounted = useMounted();
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  return (
    <section
      id="magazine"
      aria-label="Magazine ElectroManiak — actualités jeux vidéo, guides et astuces gaming"
      className="bg-white/[0.02] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* En-tête */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-neon">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            /09 — Le Magazine
          </p>
          <h2 className="mt-3 text-3xl font-bold text-foreground md:text-4xl">
            Le gaming est vaste — on vous guide
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-foreground/60 md:text-base">
            Actualités jeux vidéo — dont tout le raz-de-marée GTA VI —, guides
            d&apos;achat, astuces et entretien : l&apos;essentiel du gaming haut de
            gamme, en articles courts et concrets. Pour jouer sur le bon setup
            et bien entretenir votre électronique.
          </p>
        </div>

        {/* Grille d'articles */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <article
              key={article.slug}
              className="glass-card flex flex-col overflow-hidden"
            >
              <Dialog
                open={mounted && openSlug === article.slug}
                onOpenChange={(o) => setOpenSlug(o ? article.slug : null)}
              >
                <DialogTrigger asChild>
                  <button
                    type="button"
                    className="relative block w-full text-left"
                    aria-label={`Lire l'article : ${article.title}`}
                  >
                    <img
                      src={article.cover}
                      alt={article.coverAlt}
                      loading="lazy"
                      className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span
                      className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${CATEGORY_STYLES[article.category]}`}
                    >
                      {article.category}
                    </span>
                  </button>
                </DialogTrigger>
                <ArticleReader article={article} />
              </Dialog>

              <div className="flex flex-1 flex-col p-4">
                <p className="flex items-center gap-3 text-[11px] font-medium text-foreground/45">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                    {article.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                    {article.readMinutes} min
                  </span>
                </p>
                <h3 className="mt-2 text-base font-semibold leading-snug text-foreground">
                  {article.title}
                </h3>
                <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-foreground/55">
                  {article.excerpt}
                </p>
                <button
                  type="button"
                  onClick={() => setOpenSlug(article.slug)}
                  className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-neon transition-colors hover:text-foreground"
                >
                  Lire l&apos;article
                  <ChevronRight
                    className="h-4 w-4"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
