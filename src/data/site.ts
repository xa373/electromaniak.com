/**
 * Identité de marque et informations de contact (NAP).
 * Boutique en ligne (dropshipping) — uniquement des informations réelles :
 * pas d'adresse physique ni de société inventée.
 */
export const site = {
  brand: "ElectroManiak Gaming",
  company: "ElectroManiak Gaming",
  tagline: "Façonnez le futur du jeu",
  domain: "https://electromaniak.com",
  email: "pro@electromaniak.com",
  emailHref: "mailto:pro@electromaniak.com",
  /** WhatsApp — canal de contact principal */
  phone: "+41 77 978 97 75",
  whatsappNumber: "+41 77 978 97 75",
  whatsappHref: "https://wa.me/41779789775",
  whatsappUrl:
    "https://wa.me/41779789775?text=" +
    encodeURIComponent(
      "Bonjour ElectroManiak Gaming ! Je souhaite des informations sur vos cockpits et bureaux gaming."
    ),
  whatsappOrderUrl:
    "https://wa.me/41779789775?text=" +
    encodeURIComponent("Bonjour ElectroManiak Gaming ! Je souhaite commander :"),
  markets: "Suisse · France · Belgique · Luxembourg",
  deliveryNote: "Livraison à la porte — 1 à 2 semaines",
  supportHours: "Support 7j/7 par WhatsApp",
} as const;

/** Langues d'interface (code + label + code pays affiché). */
export const languages = [
  { code: "fr", label: "Français", cc: "FR" },
  { code: "de", label: "Deutsch", cc: "DE" },
  { code: "en", label: "English", cc: "EN" },
  { code: "it", label: "Italiano", cc: "IT" },
  { code: "es", label: "Español", cc: "ES" },
  { code: "nl", label: "Nederlands", cc: "NL" },
  { code: "pt", label: "Português", cc: "PT" },
] as const;
