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
 * thème obsidienne « Luxury Gaming Retail » : réseaux sociaux verticaux
 * à gauche, signature de domaine verticale à droite. Desktop uniquement.
 */
export function Rails() {
  const year = new Date().getFullYear();
  return (
    <>
      {/* Rail gauche — obsidienne translucide, filet rouge de marque */}
      <div className="fixed inset-y-0 left-0 z-30 hidden w-14 flex-col items-center justify-end border-r border-white/10 bg-[#0B0C0F]/90 pb-6 backdrop-blur-sm lg:flex">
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
              className="text-xs font-semibold tracking-widest text-white/45 transition-colors hover:text-neon"
              style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
            >
              {s.short}
            </a>
          ))}
        </nav>
        <span aria-hidden="true" className="mt-8 h-px w-6 bg-white/15" />
        <span
          aria-hidden="true"
          className="mt-6 text-[9px] font-medium uppercase tracking-[0.3em] text-white/30"
          style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
        >
          EM-{year}
        </span>
      </div>

      {/* Rail droite — obsidienne translucide, filet rouge de marque */}
      <div className="fixed inset-y-0 right-0 z-30 hidden w-10 flex-col items-center justify-end border-l border-white/10 bg-[#0B0C0F]/90 pb-6 backdrop-blur-sm lg:flex">
        <span aria-hidden="true" className="mb-8 h-10 w-px bg-neon/60" />
        <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-white/40">
          electromaniak.com
        </span>
        <span
          aria-hidden="true"
          className="mt-6 text-[9px] font-medium uppercase tracking-[0.3em] text-white/30"
        >
          Gaming &amp; E-sport
        </span>
      </div>
    </>
  );
}
