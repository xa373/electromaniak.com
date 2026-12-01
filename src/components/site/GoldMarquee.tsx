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
          <span
            aria-hidden="true"
            className="h-2 w-2 rotate-45 bg-arena/85"
          />
        </span>
      ))}
    </div>
  );

  return (
    <div
      aria-label={marqueeItems.join(", ")}
      className="relative z-10 flex h-10 items-center overflow-hidden bg-neon"
    >
      <div className="animate-marquee flex min-w-max">
        {row("a", true)}
        {row("b", true)}
        {row("c", true)}
        {row("d", true)}
      </div>
    </div>
  );
}
