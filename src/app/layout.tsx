import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Italiana, Poppins } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { AmbientScene } from "@/components/site/AmbientScene";
import { site } from "@/data/site";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-poppins",
});

/* Italiana — police d'affichage « étiquette de bijouterie » du héros.
   Un seul usage : les chiffres du prix (voir .hero-price-* dans globals.css).
   La variable --font-italiana est posée sur <html> puis mappée dans
   @theme inline (globals.css) sous le nom --font-display, d'où sort
   l'utilitaire `font-display`. NB : la variable next/font ne peut PAS
   s'appeler --font-display elle-même — @theme émet aussi :root
   { --font-display: … } et un même nom créerait un cycle var() (la
   police retomberait silencieusement sur Poppins). */
const italiana = Italiana({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-italiana",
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
  themeColor: "#0B0C0F",
  width: "device-width",
  initialScale: 1,
};

/**
 * Google Tag Manager — balise fournie par le client (GTM-TCW67VNH),
 * installée telle quelle : init dataLayer, gtag('js'), chargement async
 * de gtm.js. Positionnée en tête de body — l'équivalent Next.js de
 * « juste après <head> » (Script afterInteractive est injecté dans le head).
 */
const GTM_ID = "GTM-TCW67VNH";

const gtmInline = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
(function(){
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtm.js?id=${GTM_ID}';
  document.head.appendChild(s);
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${poppins.variable} ${italiana.variable} xmas dark`}
    >
      <head>
        {/* Balise Google GTM — copiée après <head> comme demandé */}
        <Script id="gtm-electromaniak" strategy="afterInteractive">
          {gtmInline}
        </Script>
      </head>
      <body className="antialiased bg-background text-foreground">
        {/* Scène ambiante site entier — décor fixe derrière TOUT le contenu
            (z-0) : aurores, bokeh, vignette, grain, projecteur. Montée UNE
            fois ici, avant {children}, pour couvrir chaque page. */}
        <AmbientScene />
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            classNames: {
              toast: "rounded-xl border-neon/40 text-foreground",
            },
          }}
        />
      </body>
    </html>
  );
}
