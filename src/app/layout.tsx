import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { site } from "@/data/site";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.domain),
  title: {
    default: "ElectroManiak — Façonnez le futur du jeu",
    template: "%s — ElectroManiak",
  },
  description:
    "Cockpits gaming, bureaux e-sport à PC intégré, écrans 165 Hz et périphériques : une collection haute gamme pour l'immersion et la performance. Livraison à la porte en 1 à 2 semaines, garantie fournisseur, support WhatsApp 7j/7.",
  keywords: [
    "cockpit gaming",
    "bureau gaming PC intégré",
    "station e-sport",
    "écran gaming 165hz",
    "écran ultrawide",
    "souris gaming sans fil",
    "clavier mécanique rgb",
    "casque gaming 7.1",
    "tablette graphique",
    "meuble gaming",
    "bureau gaming",
    "actualité jeux vidéo",
    "gta 6",
    "accessoires gaming",
    "electromaniak",
    "ElectroManiak",
  ],
  authors: [{ name: site.company }],
  manifest: "/manifest.webmanifest",
  alternates: {
    canonical: "/",
    languages: {
      fr: "/",
      de: "/",
      en: "/",
      it: "/",
      es: "/",
      nl: "/",
      pt: "/",
    },
  },
  openGraph: {
    type: "website",
    locale: "fr_CH",
    url: site.domain,
    siteName: "ElectroManiak",
    title: "ElectroManiak — Façonnez le futur du jeu",
    description:
      "Cockpits gaming, bureaux e-sport à PC intégré et meubles gaming. Livraison à la porte en 1 à 2 semaines · Garantie fournisseur · Support WhatsApp 7j/7.",
    images: [{ url: "/images/og-image.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ElectroManiak — Façonnez le futur du jeu",
    description:
      "Cockpits gaming, bureaux e-sport à PC intégré et meubles gaming. Livraison à la porte en 1 à 2 semaines · Garantie fournisseur · Support WhatsApp 7j/7.",
    images: ["/images/og-image.jpg"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" suppressHydrationWarning className={poppins.variable}>
      <body className="antialiased bg-white text-foreground">
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            classNames: {
              toast: "rounded-xl border-neon/40 text-arena",
            },
          }}
        />
      </body>
    </html>
  );
}
