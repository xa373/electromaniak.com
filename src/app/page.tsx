import { Header } from "@/components/site/Header";
import { ChristmasSnow } from "@/components/site/ChristmasSnow";
import { Hero } from "@/components/site/Hero";
import { GoldMarquee } from "@/components/site/GoldMarquee";
import { ScrollShowcase } from "@/components/site/ScrollShowcase";
import { ProductSection } from "@/components/site/ProductSection";
import { Accessories } from "@/components/site/Accessories";
import { Collections } from "@/components/site/Collections";
import { Carousel3D } from "@/components/site/Carousel3D";
import { DepthDivider } from "@/components/site/DepthDivider";
import { XmasVoucher } from "@/components/site/XmasVoucher";
import { Advantages } from "@/components/site/Advantages";
import { Reviews } from "@/components/site/Reviews";
import { Magazine } from "@/components/site/Magazine";
import { Faq } from "@/components/site/Faq";
import { Footer } from "@/components/site/Footer";
import { WhatsAppFab } from "@/components/site/WhatsAppFab";
import { ProductDialog } from "@/components/site/ProductDialog";
import { CartSheet } from "@/components/site/CartSheet";
import { CheckoutDialog } from "@/components/site/CheckoutDialog";
import { PaymentResult } from "@/components/site/PaymentResult";
import { products, sections } from "@/data/products";
import { faq } from "@/data/content";
import { articles } from "@/data/magazine";
import { site } from "@/data/site";

/** JSON-LD : Organization (sans adresse inventée) + Product + FAQPage + Blog. */
function JsonLd() {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.brand,
    url: site.domain,
    email: site.email,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      telephone: "+41 77 978 97 75",
      availableLanguage: ["fr", "de", "en"],
    },
    slogan: site.tagline,
  };

  const productList = {
    "@context": "https://schema.org",
    "@graph": products.map((p) => {
      const image = p.images[0] ?? p.variants.find((v) => v.image)?.image;
      return {
        "@type": "Product",
        name: p.name,
        description: p.shortDescription,
        keywords: p.keywords.join(", "),
        category: p.category,
        sku: p.slug, // même SKU que WooCommerce — cohérence catalogue/commandes
        ...(image ? { image: `${site.domain}${image}` } : {}),
        url: `${site.domain}/#boutique`,
        brand: { "@type": "Brand", name: "ElectroManiak Gaming" },
        offers: {
          "@type": "Offer",
          url: `${site.domain}/#boutique`,
          price: (p.priceCents / 100).toFixed(2),
          priceCurrency: "CHF",
          itemCondition: "https://schema.org/NewCondition",
          availability:
            p.stock > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/PreOrder",
          areaServed: ["CH", "FR", "BE", "LU"],
        },
        additionalProperty: p.variants.map((v) => ({
          "@type": "PropertyValue",
          name: "Finition/configuration",
          value: v.name,
          color: v.hex,
        })),
      };
    }),
  };

  const faqPage = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  /** Blog du Magazine — SEO éditorial (actualités, guides, astuces). */
  const blog = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Magazine ElectroManiak Gaming",
    url: `${site.domain}/#magazine`,
    publisher: {
      "@type": "Organization",
      name: site.brand,
    },
    blogPost: articles.map((a) => ({
      "@type": "BlogPosting",
      headline: a.title,
      description: a.excerpt,
      datePublished: a.dateIso,
      keywords: a.keywords.join(", "),
      articleSection: a.category,
      image: `${site.domain}${a.cover}`,
      author: { "@type": "Organization", name: site.brand },
      url: `${site.domain}/#magazine`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productList) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPage) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blog) }}
      />
    </>
  );
}

export default function Home() {
  return (
    // z-10 relatif : TOUT le contenu se peint au-dessus de la scène
    // ambiante fixe (AmbientScene, z-0 montée dans layout.tsx) — la neige
    // (z-[45]), le header (z-50) et les portails restent devant.
    <div className="relative z-10 flex min-h-svh flex-col">
      <JsonLd />
      {/* Édition Noël — neige + étoiles (canvas non bloquant, sans cadeaux) */}
      <ChristmasSnow />
      <Header />

      <main className="flex-1">
        {/* S1 — Héros (touche le haut de page, passe sous le header fixe) */}
        <Hero />

        {/* Bandeau or défilant */}
        <GoldMarquee />

        {/* S1a — La collection en orbite (scrollytelling épinglé :
            IMPERATOR qui pivote au fil du scroll, satellites, pill #vedette) */}
        <ScrollShowcase />

        {/* S1b — Collections (cartes catégories du pack visuel) */}
        <Collections />

        {/* S2–S4 — premières sections produit (vedette, capsule, bureau RGB) */}
        {sections.slice(0, 3).map((section) => (
          <ProductSection key={section.id} section={section} />
        ))}

        {/* Respiration — cubes cadeaux, boules flottantes, anneau d'or */}
        <DepthDivider variant="a" />

        {/* S5–S7 — sections produit suivantes (bureau tiroir, bureau eau,
            table de nuit space-capsule) */}
        {sections.slice(3).map((section) => (
          <ProductSection key={section.id} section={section} />
        ))}

        {/* S8 — Accessoires (écrans, souris, claviers, casques, tablettes) */}
        <Accessories />

        {/* S8b — Chèque Noël 200 CHF (bureaux & cockpits, récupérable par e-mail) */}
        <XmasVoucher />

        {/* Respiration — satellite table de nuit + cubes + boules */}
        <DepthDivider variant="b" />

        {/* S10 — Carrousel 3D (boost scroll via wrapper externe) */}
        <Carousel3D />

        {/* S11 — Avantages */}
        <Advantages />

        {/* S12 — Avis clients */}
        <Reviews />

        {/* S9 — Magazine : guides, astuces, entretien (blog SEO) */}
        <Magazine />

        {/* Respiration — satellite bureau tiroir + anneau d'or */}
        <DepthDivider variant="c" />

        {/* S13 — FAQ */}
        <Faq />
      </main>

      <Footer />

      {/* Widgets flottants & overlays */}
      <WhatsAppFab />
      <ProductDialog />
      <CartSheet />
      <CheckoutDialog />

      {/* Retour Stripe Checkout : vérification paiement + toasts + analytics */}
      <PaymentResult />
    </div>
  );
}
