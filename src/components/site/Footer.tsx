import { Mail, MessageCircle } from "lucide-react";
import { Logo } from "./Logo";
import { LegalLinks } from "./LegalDialog";
import { site } from "@/data/site";

const SHOP_LINKS = [
  { label: "Vedette — Cockpit IMPERATOR", href: "#vedette" },
  { label: "Cockpit e-sport", href: "#capsule" },
  { label: "Bureau PC RGB", href: "#bureau-rgb" },
  { label: "Bureau PC tiroir", href: "#bureau-tiroir" },
  { label: "Table e-sport transparente", href: "#bureau-eau" },
  { label: "Space Capsule", href: "#space-nightstand" },
  { label: "Accessoires", href: "#accessoires" },
  { label: "La collection (carrousel)", href: "#boutique" },
];

const INFO_LINKS = [
  { label: "Magazine — actus, guides & astuces", href: "#magazine" },
  { label: "Livraison & retours", href: "#faq" },
  { label: "Avis", href: "#avis" },
  { label: "FAQ", href: "#faq" },
];

/** Footer (arena-deep, #contact) — sticky en bas de page via mt-auto. */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      id="contact"
      aria-label="Contact et informations légales"
      className="mt-auto bg-arena-deep/75 pb-[max(0px,env(safe-area-inset-bottom))]"
    >
      {/* Édition Noël — barre d'alliance rouge-vert à ronds blancs en couronne */}
      <div aria-hidden="true" className="xmas-alliance-bar hidden h-2.5 w-full xmas:block" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Colonne 1 — marque */}
          <div>
            <Logo tone="light" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/55">
              Cockpits gaming, bureaux e-sport à PC intégré et meubles
              gaming — une sélection haut de gamme, livrée directement
              à votre porte.
            </p>
            <p className="mt-4 text-xs text-white/45">
              Livraison : {site.markets}
            </p>
          </div>

          {/* Colonne 2 — boutique */}
          <nav aria-label="Boutique">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-neon">
              Boutique
            </h3>
            <ul className="mt-4 space-y-2.5">
              {SHOP_LINKS.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    className="text-sm text-white/60 transition-colors hover:text-neon-soft"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Colonne 3 — informations + légal */}
          <nav aria-label="Informations">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-neon">
              Informations
            </h3>
            <ul className="mt-4 space-y-2.5">
              {INFO_LINKS.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    className="text-sm text-white/60 transition-colors hover:text-neon-soft"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              <LegalLinks />
            </ul>
          </nav>

          {/* Colonne 4 — contact NAP */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-neon">
              Contact
            </h3>
            <address className="mt-4 space-y-3 not-italic">
              <p className="flex items-start gap-2.5 text-sm text-white/60">
                <strong className="font-semibold text-white/85">
                  {site.brand}
                </strong>
              </p>
              <p className="text-sm text-white/60">
                {site.domain.replace("https://", "")}
              </p>
              <p className="flex items-center gap-2.5 text-sm text-white/60">
                <MessageCircle className="h-4 w-4 shrink-0 text-neon" aria-hidden="true" />
                <a
                  href={site.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-neon-soft"
                >
                  WhatsApp {site.whatsappNumber}
                </a>
              </p>
              <p className="flex items-center gap-2.5 text-sm text-white/60">
                <Mail className="h-4 w-4 shrink-0 text-neon" aria-hidden="true" />
                <a href={site.emailHref} className="transition-colors hover:text-neon-soft">
                  {site.email}
                </a>
              </p>
              <p className="flex items-center gap-2.5 text-sm text-white/60">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-neon"
                />
                {site.supportHours}
              </p>
            </address>
            <a
              href={site.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-whatsapp px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-whatsapp-text"
            >
              <WhatsAppGlyph className="h-4 w-4" />
              Écrire sur WhatsApp
            </a>

            {/* Moyens de paiement */}
            <div className="mt-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-neon">
                Paiement
              </h3>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white/70">
                  Virement (RIB)
                </span>
                <span className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white/70">
                  Visa
                </span>
                <span className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white/70">
                  Mastercard
                </span>
                <span className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white/70">
                  Amex
                </span>
                <span className="rounded-md bg-[#635BFF]/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white/80">
                  Stripe
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Barre basse */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 sm:flex-row sm:px-6">
          <p className="text-xs text-white/45">
            © {year} {site.brand} — {site.domain.replace("https://", "")} — Tous droits réservés.
          </p>
          <p className="text-xs text-white/45">{site.deliveryNote}</p>
        </div>
      </div>
    </footer>
  );
}

/** Glyphe WhatsApp officiel (inline, Lucide ne fournit plus les marques). */
export function WhatsAppGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.246-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}
