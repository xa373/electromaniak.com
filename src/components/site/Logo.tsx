/**
 * Logo ElectroManiak Gaming — emblème premium hexagonal à double cadre,
 * éclair métallisé à facette et wordmark « ELECTROMANIAK / GAMING ».
 * Identité remplaçable par un logo image sans impacter le layout.
 */
export function LogoMark({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label="Logo ElectroManiak Gaming"
      className={className}
    >
      <defs>
        {/* Cadre hexagonal — gradient métallique vert */}
        <linearGradient id="em-ring" x1="10" y1="4" x2="38" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--logo-ring-1, #B9FFD3)" />
          <stop offset="0.55" stopColor="var(--logo-ring-2, #2EE86E)" />
          <stop offset="1" stopColor="var(--logo-ring-3, #0E8F42)" />
        </linearGradient>
        {/* Fond interne — gris carbonne profond avec léger relief */}
        <linearGradient id="em-bg" x1="24" y1="7" x2="24" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1A1D22" />
          <stop offset="1" stopColor="#0B0D10" />
        </linearGradient>
        {/* Éclair — facette claire vers sombre (effet métal brossé) */}
        <linearGradient id="em-bolt" x1="17" y1="10" x2="31" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--logo-bolt-1, #D9FFE8)" />
          <stop offset="0.45" stopColor="var(--logo-bolt-2, #2EE86E)" />
          <stop offset="1" stopColor="var(--logo-bolt-3, #0FA34B)" />
        </linearGradient>
      </defs>

      {/* Cadre extérieur — hairline métallique */}
      <path
        d="M24 2 43.05 13 V35 L24 46 4.95 35 V13 Z"
        fill="none"
        stroke="url(#em-ring)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Coque interne sombre */}
      <path
        d="M24 7.5 38.29 15.75 V32.25 L24 40.5 9.71 32.25 V15.75 Z"
        fill="url(#em-bg)"
        stroke="var(--logo-hairline, #2EE86E)"
        strokeOpacity="0.28"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />

      {/* Éclair signature « Electro » */}
      <path
        d="M27.4 9.1 15.1 27.1 h7.7 L19.9 38.9 32.9 20.9 h-7.9 Z"
        fill="url(#em-bolt)"
        stroke="url(#em-bolt)"
        strokeWidth="0.5"
        strokeLinejoin="round"
      />
      {/* Arête lumineuse — reflet sur la face gauche */}
      <path
        d="M27.4 9.1 15.1 27.1"
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth="0.7"
        strokeLinecap="round"
        fill="none"
      />

      {/* Losange LED d'accent */}
      <path d="M34.5 9.5 36.4 11.4 34.5 13.3 32.6 11.4 Z" fill="var(--logo-led, #8FF7B4)" />
    </svg>
  );
}

export function Logo({
  tone = "dark",
  className = "",
}: {
  /** "dark" = texte sombre (fond clair) · "light" = texte blanc (fond sombre) */
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <LogoMark className="h-11 w-11 shrink-0" />
      <span className="flex flex-col leading-none">
        <span
          className={`text-[17px] font-extrabold uppercase tracking-[0.08em] ${
            tone === "dark" ? "text-arena" : "text-white"
          }`}
        >
          Electro<span className="text-neon-dark">maniak</span>
        </span>
        <span className="mt-1.5 flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-px w-5 bg-neon/70"
          />
          <span className="text-[9px] font-bold uppercase tracking-[0.5em] text-neon-dark">
            Gaming
          </span>
          <span
            aria-hidden="true"
            className="h-px w-5 bg-neon/70"
          />
        </span>
      </span>
    </span>
  );
}
