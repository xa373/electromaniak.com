const SOCIALS = [
  {
    short: "Ig",
    label: "Instagram ElectroManiak",
    href: "https://www.instagram.com/electromaniak",
  },
  {
    short: "Fb",
    label: "Facebook ElectroManiak",
    href: "https://www.facebook.com/electromaniak",
  },
  {
    short: "Yt",
    label: "YouTube ElectroManiak",
    href: "https://www.youtube.com/@electromaniak",
  },
];

/**
 * Rails verticales — cadres hairline avant les bords gauche et droit,
 * comme la référence design : réseaux sociaux verticaux à gauche,
 * signature de domaine verticale à droite. Desktop uniquement.
 */
export function Rails() {
  const year = new Date().getFullYear();
  return (
    <>
      {/* Rail gauche — ligne verticale verte (néon de marque) */}
      <div className="fixed inset-y-0 left-0 z-30 hidden w-14 flex-col items-center justify-end border-r border-neon bg-white pb-6 lg:flex">
        <span aria-hidden="true" className="mb-8 h-10 w-px bg-neon/60" />
        <nav
          aria-label="Réseaux sociaux"
          className="flex flex-col items-center gap-7"
        >
          {SOCIALS.map((s) => (
            <a
              key={s.short}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              className="text-xs font-semibold tracking-widest text-arena/45 transition-colors hover:text-neon-dark"
              style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
            >
              {s.short}
            </a>
          ))}
        </nav>
        <span aria-hidden="true" className="mt-8 h-px w-6 bg-arena/15" />
        <span
          aria-hidden="true"
          className="mt-6 text-[9px] font-medium uppercase tracking-[0.3em] text-arena/30"
          style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
        >
          EM-{year}
        </span>
      </div>

      {/* Rail droite — ligne verticale verte (néon de marque) */}
      <div className="fixed inset-y-0 right-0 z-30 hidden w-10 flex-col items-center justify-end border-l border-neon bg-white pb-6 lg:flex">
        <span aria-hidden="true" className="mb-8 h-10 w-px bg-neon/60" />
        <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-arena/35">
          electromaniak.com
        </span>
        <span
          aria-hidden="true"
          className="mt-6 text-[9px] font-medium uppercase tracking-[0.3em] text-arena/30"
        >
          Gaming &amp; E-sport
        </span>
      </div>
    </>
  );
}
