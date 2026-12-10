import { marqueeItems } from "@/data/content";

/**
 * Bandeau or défilant entre le héros et la première section produit.
 * Marquee infini 36 s (contenu dupliqué, translateX 0 → −50 %),
 * losanges arena en séparateurs. Version statique sr-only pour l'accessibilité.
 */
export function GoldMarquee() {
  const row = (key: string, hidden: boolean) => (
    <div
      key={key}
      aria-hidden={hidden}
      className="flex shrink-0 items-center whitespace-nowrap"
    >
      {marqueeItems.map((item) => (
        <span key={item} className="flex items-center">
          <span className="px-5 text-xs font-semibold tracking-wide text-arena md:text-[13px]">
            {item}
          </span>
          {/* Édition Noël — ronds blancs au lieu des losanges */}
          <span
            aria-hidden="true"
            className="h-2 w-2 rotate-45 bg-arena/85 xmas:h-2.5 xmas:w-2.5 xmas:rotate-0 xmas:rounded-full xmas:bg-white"
          />
        </span>
      ))}
    </div>
  );

  return (
    <div
      aria-label={marqueeItems.join(", ")}
      className="relative z-10 flex h-10 items-center overflow-hidden bg-neon xmas:bg-gradient-to-r xmas:from-sapin-dark xmas:via-neon xmas:to-sapin"
    >
      {/* Lisières sucre d'orge (barres blanches) — édition Noël */}
      <span
        aria-hidden="true"
        className="xmas-stripes absolute inset-x-0 top-0 z-10 h-[3px] bg-[#1D6B3C] opacity-80 xmas:block"
      />
      <span
        aria-hidden="true"
        className="xmas-stripes absolute inset-x-0 bottom-0 z-10 h-[3px] bg-[#1D6B3C] opacity-80 xmas:block"
      />
      <div className="animate-marquee flex min-w-max">
        {row("a", true)}
        {row("b", true)}
        {row("c", true)}
        {row("d", true)}
      </div>
    </div>
  );
}
