"use client";

import { useEffect, useState } from "react";
import { site } from "@/data/site";
import { WhatsAppGlyph } from "./Footer";

/**
 * Bouton flottant WhatsApp — bas droite, glow vert, respecte la safe-area iOS,
 * s'efface en douceur quand le footer (#contact) devient visible.
 */
export function WhatsAppFab() {
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    const footer = document.getElementById("contact");
    if (!footer) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setFooterVisible(entries.some((e) => e.isIntersecting));
      },
      { threshold: 0.12 }
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <a
      href={site.whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Discuter avec ElectroManiak sur WhatsApp"
      className={`whatsapp-glow fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-bottom))] z-40 flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white transition-all duration-500 hover:scale-105 hover:bg-whatsapp-text lg:right-[3.75rem] ${
        footerVisible
          ? "pointer-events-none translate-y-6 opacity-0"
          : "translate-y-0 opacity-100"
      }`}
    >
      <WhatsAppGlyph className="h-7 w-7" />
    </a>
  );
}
