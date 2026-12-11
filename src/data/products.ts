/**
 * ELECTROMANIAK — CATALOGUE GAMING (source unique, 100 % data-driven)
 *
 * POINT D'EXTENSION POUR LES IMPORTS ALIEXPRESS :
 * Tout le site (sections, accessoires, carrousel, fiche produit,
 * panier) est piloté par ce fichier. Pour ajouter/remplacer un produit :
 *   1. éditer ce fichier (produits + sections),
 *   2. déposer les photos dans /public/images/gaming/ (ou URLs absolues),
 *   3. ne JAMAIS toucher au code des composants.
 * L'ordre des sections = l'ordre du tableau `sections`.
 * Les thèmes sont dérivés de la couleur de la variante présentée.
 *
 * Sources produit : pages AliExpress fournies par le client + recherches
 * AliExpress (skill aliexpress-browser) — items référencés en commentaire.
 * Prix de vente CHF fixés par ElectroManiak (marge forte, valeur perçue).
 */

export type ProductCategory =
  | "cockpits"
  | "bureaux"
  | "meubles"
  | "accessoires";
export type ProductBadge = "nouveau" | "promo" | "edition" | "bestseller";

export interface ProductVariant {
  name: string;
  hex: string;
  /** Photo de la variante, ex : "/images/gaming/cockpit-cluvens-imperator/01.jpg". Absent = pastille couleur. */
  image?: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  slug: string;
  name: string;
  category: ProductCategory;
  /** Prix en CENTIMES de CHF (349000 = 3'490 CHF) */
  priceCents: number;
  /** Prix barré (affiché en promo) */
  compareAtCents?: number;
  badge?: ProductBadge;
  /** ~155 caractères, SEO + JSON-LD */
  shortDescription: string;
  keywords: string[];
  /** Description longue (fiche produit) */
  description: string;
  features: string[];
  specs: ProductSpec[];
  variants: ProductVariant[];
  /** Galerie additionnelle (photos secondaires) */
  images: string[];
  stock: number;
  featured: boolean;
}

/* ————————————————————————————————————————————————
   THÈMES DE SECTIONS (obsidienne alternée, voiles translucides)
   Fonds à alpha 0.72 (≥ 0.6) : lisibilité AA du texte #F2EFE8
   conservée, et la scène ambiante (AmbientScene, z-0) transparaît.
———————————————————————————————————————————————— */

export type ThemeKey =
  | "PEARL"
  | "CARBONE"
  | "NEON"
  | "STEEL"
  | "VERRE"
  | "SILHOUET";

export interface SectionTheme {
  /** Fond CSS du voile de section — TRANSLUCIDE (alpha ≥ 0.6) pour laisser
   *  transparaître la scène ambiante fixe peinte derrière la page. */
  bg: string;
  kicker: string;
  title: string;
  body: string;
  trait: string;
  ghost: string;
  /** true = blocs prix/pastilles en variante claire (fond sombre) */
  dark: boolean;
  /** Voile radial optionnel posé au-dessus du fond */
  vignette?: string;
}

export const themes: Record<ThemeKey, SectionTheme> = {
  PEARL: {
    bg: "rgba(11, 12, 15, 0.72)",
    kicker: "#E8323C",
    title: "#F2EFE8",
    body: "rgba(242,239,232,0.66)",
    trait: "rgba(232,50,60,0.75)",
    ghost: "rgba(255,255,255,0.045)",
    dark: true,
  },
  CARBONE: {
    bg: "rgba(16, 17, 20, 0.72)",
    kicker: "#E8323C",
    title: "#F2EFE8",
    body: "rgba(242,239,232,0.66)",
    trait: "rgba(232,50,60,0.75)",
    ghost: "rgba(255,255,255,0.045)",
    dark: true,
  },
  NEON: {
    bg: "rgba(11, 12, 15, 0.72)",
    kicker: "#E8323C",
    title: "#F2EFE8",
    body: "rgba(242,239,232,0.66)",
    trait: "rgba(232,50,60,0.75)",
    ghost: "rgba(255,255,255,0.045)",
    dark: true,
  },
  STEEL: {
    bg: "rgba(16, 17, 20, 0.72)",
    kicker: "#E8323C",
    title: "#F2EFE8",
    body: "rgba(242,239,232,0.66)",
    trait: "rgba(232,50,60,0.75)",
    ghost: "rgba(255,255,255,0.045)",
    dark: true,
  },
  VERRE: {
    bg: "rgba(11, 12, 15, 0.72)",
    kicker: "#E8323C",
    title: "#F2EFE8",
    body: "rgba(242,239,232,0.66)",
    trait: "rgba(232,50,60,0.75)",
    ghost: "rgba(255,255,255,0.045)",
    dark: true,
  },
  SILHOUET: {
    bg: "rgba(16, 17, 20, 0.72)",
    kicker: "#E8323C",
    title: "#F2EFE8",
    body: "rgba(242,239,232,0.66)",
    trait: "rgba(232,50,60,0.75)",
    ghost: "rgba(255,255,255,0.045)",
    dark: true,
  },
};

/* ————————————————————————————————————————————————
   SECTIONS PRODUITS (une par variante photographiée)
———————————————————————————————————————————————— */

export interface SectionConfig {
  /** id d'ancrage, ex : "vedette" */
  id: string;
  /** numéro affiché "/02"… */
  number: string;
  productSlug: string;
  /** nom de la variante présentée (doit exister dans product.variants) */
  variantName: string;
  theme: ThemeKey;
  reversed: boolean;
  kicker: string;
  title: string;
  paragraph: string;
  /** 5 caractéristiques à puces dégradées néon */
  features: string[];
  /** légende centrée sous la photo */
  caption: string;
}

export const sections: SectionConfig[] = [
  {
    id: "vedette",
    number: "02",
    productSlug: "cockpit-cluvens-imperator",
    variantName: "Blanche",
    theme: "PEARL",
    reversed: false,
    kicker: "Cockpit IMPERATOR — Finition blanche",
    title: "La station de jeu ultime",
    paragraph:
      "Une coque arquée au design futuriste qui embrasse trois écrans incurvés, un siège ergonomique à massage thermique et l'effet zéro gravité : l'IMPERATOR transforme chaque session en expérience totale.",
    features: [
      "Massage thermique intégré au siège ergonomique",
      "Effet zéro gravité pour les longues sessions",
      "Support pour trois écrans incurvés",
      "Éclairage RVB futuriste",
      "Repose-pieds ajourés et tablette clavier intégrée",
    ],
    caption: "Vue d'ensemble — Finition blanche",
  },
  {
    id: "capsule",
    number: "03",
    productSlug: "cockpit-space-capsule",
    variantName: "Frigate noir",
    theme: "CARBONE",
    reversed: true,
    kicker: "Cockpit e-sport — Capsule spatiale",
    title: "Votre capsule de jeu immersive",
    paragraph:
      "Une arche circulaire en acier inoxydable qui suspend votre écran à la hauteur parfaite, un siège inclinable avec repose-jambes et un plateau intégré : la capsule e-sport passe le jeu au niveau supérieur.",
    features: [
      "Arche porte-écran intégrée et orientable",
      "Siège inclinable avec repose-jambes",
      "Structure en acier inoxydable robuste",
      "Plateau intégré pour clavier et souris",
      "Finitions Frigate noir ou blanc",
    ],
    caption: "Vue de profil — Finition Frigate noir",
  },
  {
    id: "bureau-rgb",
    number: "04",
    productSlug: "bureau-pc-rgb",
    variantName: "Noir",
    theme: "NEON",
    reversed: false,
    kicker: "Bureau PC RGB — Deux-en-un",
    title: "La machine vit dans le bureau",
    paragraph:
      "Le boîtier PC s'intègre directement dans le bureau, révélé par un panneau latéral en verre trempé et un éclairage RGB multicolore. Vos composants deviennent une pièce maîtresse exposée, avec la ventilation qui suit.",
    features: [
      "Boîtier PC intégré dans le plateau",
      "Panneau latéral en verre trempé",
      "Éclairage RGB multicolore",
      "Grilles d'aération pour la ventilation",
      "Pieds en Z stables, port d'accès en façade",
    ],
    caption: "Vue trois quarts — Finition noire, LED RGB",
  },
  {
    id: "bureau-tiroir",
    number: "05",
    productSlug: "bureau-pc-tiroir",
    variantName: "Classique blanc",
    theme: "STEEL",
    reversed: true,
    kicker: "Bureau PC intégré — Tiroir transparent",
    title: "Le PC qui se range en douceur",
    paragraph:
      "Grand châssis transparent glissé dans le tiroir central, plateau spacieux au-dessus : ce bureau fusionne poste de travail et machine sans jamais encombrer la pièce. Versions classiques ou motorisées, quatre tailles.",
    features: [
      "Boîtier PC transparent intégré au tiroir",
      "Versions classiques ou motorisées (élévateur)",
      "Quatre tailles : 100 à 160 cm de large",
      "Structure noire robuste, plateau clair",
      "Éclairage RGB pour l'ambiance",
    ],
    caption: "Tiroir ouvert — Boîtier intégré transparent",
  },
  {
    id: "bureau-eau",
    number: "06",
    productSlug: "table-e-sport-transparente",
    variantName: "130 cm",
    theme: "VERRE",
    reversed: false,
    kicker: "Table e-sport — Refroidissement liquide",
    title: "Tout transparent, tout fluide",
    paragraph:
      "Une table de forme spéciale entièrement transparente où le châssis de grande taille se révèle au regard : refroidissement liquide visible, écran incurvé en arche et option écran secondaire. Quatre tailles, un style futuriste.",
    features: [
      "Surface entièrement transparente",
      "Châssis grande taille à refroidissement liquide",
      "Écran incurvé intégré + option écran secondaire",
      "Quatre tailles : 110 à 180 cm",
      "Éclairage RGB futuriste",
    ],
    caption: "Vue d'ensemble — 130 cm, watercooling visible",
  },
  {
    id: "space-nightstand",
    number: "07",
    productSlug: "space-capsule-nightstand",
    variantName: "No. 8 amélioré",
    theme: "SILHOUET",
    reversed: true,
    kicker: "Space Capsule — Table de chevet gaming",
    title: "Le fauteuil qui optimise chaque mètre carré",
    paragraph:
      "Un fauteuil relax noir en similicuir, un bras robotique articulé qui suspend l'écran au-dessus de vous et un bureau élévateur intégré : la station e-sports pensée pour la chambre, 19 configurations disponibles.",
    features: [
      "Bras robotique articulé porte-écran",
      "Bureau élévateur intégré",
      "Fauteuil relax avec repose-jambes",
      "Plateaux dédiés aux périphériques",
      "Structure métallique à tubes argentés",
    ],
    caption: "Vue d'ensemble — No. 8, fauteuil + bureau intégré",
  },
];

/* ————————————————————————————————————————————————
   PRODUITS
———————————————————————————————————————————————— */

export const products: Product[] = [
  {
    slug: "cockpit-cluvens-imperator",
    name: "Cockpit gaming IMPERATOR — massage thermique & zéro gravité",
    category: "cockpits",
    priceCents: 699000,
    compareAtCents: 829000,
    badge: "bestseller",
    shortDescription:
      "Cockpit gaming premium en coque arquée : massage thermique, effet zéro gravité, support triple écran incurvé et éclairage RVB. Finition blanche ou noire.",
    keywords: [
      "cockpit gaming",
      "poste de jeu premium",
      "siège gaming e-sport",
      "massage thermique",
      "zéro gravité",
      "station e-sport",
      "cockpit triple écran",
    ],
    description:
      "Le cockpit IMPERATOR est le poste de jeu qui change tout : une coque arquée au design futuriste et anguleux, pensée pour accueillir trois écrans incurvés et une configuration complète sans compromis. Le siège ergonomique intègre un massage thermique et un effet zéro gravité : la pression s'efface, les longues sessions deviennent un rituel de confort. Éclairage RVB, repose-pieds ajourés ergonomiques et tablette clavier intégrée complètent l'ensemble. Livraison à la porte en 1 à 2 semaines, garantie fournisseur.",
    features: [
      "Massage thermique intégré au siège",
      "Effet zéro gravité pour un confort optimal",
      "Support pour trois écrans incurvés",
      "Éclairage RVB futuriste",
      "Repose-pieds ajourés + tablette clavier",
    ],
    specs: [
      { label: "Finitions", value: "Blanche · Noire" },
      { label: "Écrans", value: "Support triple écran incurvé" },
      { label: "Confort", value: "Massage thermique + zéro gravité" },
      { label: "Éclairage", value: "RVB intégrée" },
      { label: "Garantie", value: "Garantie fournisseur" },
    ],
    variants: [
      {
        name: "Blanche",
        hex: "#F2F2EF",
        image: "/images/gaming/cockpit-cluvens-imperator/01.jpg",
      },
      { name: "Noire", hex: "#16171A" },
    ],
    images: [
      "/images/gaming/cockpit-cluvens-imperator/02.jpg",
      "/images/gaming/cockpit-cluvens-imperator/04.jpg",
      "/images/gaming/cockpit-cluvens-imperator/05.jpg",
    ],
    stock: 1,
    featured: true,
  },
  {
    slug: "cockpit-space-capsule",
    name: "Cockpit e-sport intégré — capsule spatiale",
    category: "cockpits",
    priceCents: 369000,
    compareAtCents: 449000,
    badge: "nouveau",
    shortDescription:
      "Cockpit e-sport intégré : arche porte-écran, siège inclinable avec repose-jambes, bureau intégré et structure en acier inoxydable. Frigate noir ou blanc.",
    keywords: [
      "cockpit gaming",
      "station e-sport",
      "fauteuil gaming",
      "cockpit intégré",
      "capsule spatiale gaming",
      "bureau gaming",
    ],
    description:
      "La capsule e-sport réunit tout ce qu'une session exige : une arche circulaire qui suspend l'écran à la hauteur idéale, un siège inclinable avec repose-jambes pour la posture, et un plateau intégré qui garde clavier et souris à portée de main. La structure en acier inoxydable assure la stabilité dans la durée. Un design futuriste et épuré, disponible en finitions Frigate noir ou Frigate blanc.",
    features: [
      "Arche porte-écran intégrée et orientable",
      "Siège inclinable avec repose-jambes",
      "Structure en acier inoxydable robuste",
      "Plateau intégré pour la configuration",
      "Finitions Frigate noir ou blanc",
    ],
    specs: [
      { label: "Couleurs", value: "Frigate (black) · Frigate (white)" },
      { label: "Structure", value: "Acier inoxydable" },
      { label: "Fonctions", value: "Support d'ordinateur, bureau intégré, chaise inclinable" },
      { label: "Style", value: "Capsule spatiale futuriste" },
      { label: "Garantie", value: "Garantie fournisseur" },
    ],
    variants: [
      {
        name: "Frigate noir",
        hex: "#101114",
        image: "/images/gaming/cockpit-space-capsule/01-clean.jpg",
      },
      { name: "Frigate blanc", hex: "#EFEFEA" },
    ],
    images: [
      "/images/gaming/cockpit-space-capsule/02.jpg",
      "/images/gaming/cockpit-space-capsule/04.jpg",
      "/images/gaming/cockpit-space-capsule/05.jpg",
      "/images/gaming/cockpit-space-capsule/06.jpg",
    ],
    stock: 12,
    featured: true,
  },
  {
    slug: "bureau-pc-rgb",
    name: "Bureau gaming PC intégré RGB — deux-en-un",
    category: "bureaux",
    priceCents: 247500,
    compareAtCents: 299000,
    badge: "bestseller",
    shortDescription:
      "Bureau gaming deux-en-un avec boîtier PC intégré, panneau latéral en verre trempé et éclairage RGB multicolore. Finitions noire ou blanche.",
    keywords: [
      "bureau gaming",
      "boîtier PC intégré",
      "bureau RGB",
      "meuble e-sport",
      "bureau deux-en-un",
      "station gaming",
    ],
    description:
      "Ce bureau gaming deux-en-un combine espace de travail et boîtier PC haute performance : le châssis s'intègre directement dans le plateau, exposé par un panneau latéral en verre trempé et un éclairage RGB multicolore. Les pieds en Z assurent la stabilité et un profil résolument moderne, les grilles d'aération prennent soin de la ventilation, et les ports restent accessibles en façade. La station e-sport immersive, prête à briller.",
    features: [
      "Boîtier PC intégré dans le bureau",
      "Éclairage RGB multicolore",
      "Panneau latéral en verre trempé",
      "Ventilation optimisée par grilles d'aération",
      "Pieds en Z, port d'accès facile aux composants",
    ],
    specs: [
      { label: "Couleurs", value: "Noir · Blanc" },
      { label: "Style", value: "Gaming / e-sport" },
      { label: "Matériaux", value: "Structure principale, verre trempé" },
      { label: "Éclairage", value: "RGB multicolore" },
      { label: "Garantie", value: "Garantie fournisseur" },
    ],
    variants: [
      {
        name: "Noir",
        hex: "#131316",
        image: "/images/gaming/bureau-pc-rgb/02-clean.jpg",
      },
      {
        name: "Blanc",
        hex: "#F0F0EB",
        image: "/images/gaming/bureau-pc-rgb/01-clean.jpg",
      },
    ],
    images: [
      "/images/gaming/bureau-pc-rgb/02.jpg",
      "/images/gaming/bureau-pc-rgb/03.jpg",
      "/images/gaming/bureau-pc-rgb/04.jpg",
      "/images/gaming/bureau-pc-rgb/05.jpg",
      "/images/gaming/bureau-pc-rgb/06.jpg",
    ],
    stock: 15,
    featured: true,
  },
  {
    slug: "bureau-pc-tiroir",
    name: "Bureau gaming PC intégré — tiroir transparent",
    category: "bureaux",
    priceCents: 342000,
    compareAtCents: 419000,
    badge: "nouveau",
    shortDescription:
      "Bureau gaming avec boîtier PC intégré transparent dans le tiroir, structure noire robuste, plateau clair et éclairage RGB. Versions classiques ou motorisées.",
    keywords: [
      "bureau gaming",
      "boîtier PC intégré",
      "bureau avec tiroir PC",
      "bureau e-sport",
      "meuble gaming",
      "bureau PC transparent",
    ],
    description:
      "Le grand châssis transparent se glisse entièrement dans le tiroir central : le PC disparaît quand il ne sert pas, s'expose quand il brille. Le plateau gris clair repose sur une structure noire robuste, rehaussée par un éclairage RGB multicolore. Choisissez la version classique ou motorisée (plateau élévateur) et la taille adaptée à votre pièce : 100, 122, 150 ou 160 cm de large. La solution e-sport élégante, sans encombrer la pièce.",
    features: [
      "Boîtier PC transparent intégré au tiroir",
      "Versions classiques ou motorisées",
      "Quatre largeurs : 100 à 160 cm",
      "Structure noire robuste, plateau clair",
      "Éclairage RGB multicolore",
    ],
    specs: [
      { label: "Couleurs", value: "Noir · Blanc" },
      { label: "Dimensions", value: "100×75×79 · 122×75×79 · 150×75×79 · 160×75×79 cm" },
      { label: "Versions", value: "Classique ou motorisée (élévateur)" },
      { label: "Châssis", value: "Grand format, panneau transparent" },
      { label: "Garantie", value: "Garantie fournisseur" },
    ],
    variants: [
      { name: "Classique blanc", hex: "#EFEFEA", image: "/images/gaming/bureau-pc-tiroir/01-clean.jpg" },
      { name: "Classique noir", hex: "#191A1D" },
      { name: "Motorisé blanc", hex: "#F1F1EE" },
      { name: "Motorisé noir", hex: "#141417" },
    ],
    images: [
      "/images/gaming/bureau-pc-tiroir/02.jpg",
      "/images/gaming/bureau-pc-tiroir/03.jpg",
      "/images/gaming/bureau-pc-tiroir/04.jpg",
      "/images/gaming/bureau-pc-tiroir/05.jpg",
    ],
    stock: 20,
    featured: true,
  },
  {
    slug: "table-e-sport-transparente",
    name: "Table e-sport transparente — refroidissement liquide",
    category: "bureaux",
    priceCents: 297500,
    compareAtCents: 359000,
    badge: "nouveau",
    shortDescription:
      "Table e-sport entièrement transparente : châssis grand format à refroidissement liquide visible, écran incurvé, option écran secondaire. Quatre tailles.",
    keywords: [
      "table e-sport",
      "bureau gaming transparent",
      "cockpit gaming",
      "refroidissement liquide",
      "bureau PC intégré",
      "table gaming",
    ],
    description:
      "Une table de forme spéciale, entièrement transparente, qui fait du châssis de grande taille une pièce centrale : le refroidissement liquide se joue du regard, les composants se révèlent sous la surface. L'arche porte un écran incurvé, avec l'option d'un écran secondaire pour les configurations exigeantes. Quatre tailles (110, 130, 150 ou 180 cm) épousent chaque pièce. Le watercooling devient une signature visuelle.",
    features: [
      "Surface entièrement transparente",
      "Châssis grand format à refroidissement liquide",
      "Écran incurvé intégré + option écran secondaire",
      "Quatre tailles : 110 à 180 cm",
      "Éclairage RGB futuriste",
    ],
    specs: [
      { label: "Tailles", value: "110 cm · 130 cm · 150 cm · 180 cm" },
      { label: "Refroidissement", value: "Liquide intégré, visible" },
      { label: "Écrans", value: "Incurvé intégré + option secondaire" },
      { label: "Style", value: "Cockpit gaming futuriste" },
      { label: "Garantie", value: "Garantie fournisseur" },
    ],
    variants: [
      { name: "130 cm", hex: "#C2C6CB", image: "/images/gaming/table-e-sport-transparente/01-clean.jpg" },
      { name: "110 cm", hex: "#C9CCD0" },
      { name: "150 cm", hex: "#BCBFC5" },
      { name: "180 cm", hex: "#B4B8BF" },
    ],
    images: [
      "/images/gaming/table-e-sport-transparente/05.jpg",
      "/images/gaming/table-e-sport-transparente/06.jpg",
    ],
    stock: 14,
    featured: true,
  },
  {
    slug: "space-capsule-nightstand",
    name: "Table de chevet Space Capsule — bras robotique & bureau élévateur",
    category: "meubles",
    priceCents: 218900,
    compareAtCents: 269000,
    badge: "nouveau",
    shortDescription:
      "Station e-sports chambre : fauteuil relax similicuir, bras robotique articulé porte-écran, bureau élévateur intégré. 19 configurations disponibles.",
    keywords: [
      "table de chevet gaming",
      "station e-sports",
      "bras robotique écran",
      "bureau élévateur",
      "fauteuil gaming",
      "meuble gaming chambre",
    ],
    description:
      "La Space Capsule transforme la chambre en station e-sports complète : un fauteuil relax en similicuir noir avec repose-jambes, un bras robotique articulé qui suspend l'écran au-dessus de vous et un bureau élévateur intégré pour travailler ou jouer allongé. La structure métallique à tubes argentés promet la stabilité, les plateaux dédiés accueillent clavier, souris et périphériques. Dix-neuf configurations disponibles, du modèle renforcé au sofa électrique.",
    features: [
      "Bras robotique articulé porte-écran",
      "Bureau élévateur intégré",
      "Fauteuil relax avec repose-jambes",
      "Plateaux dédiés aux périphériques",
      "Structure métallique à tubes argentés",
    ],
    specs: [
      { label: "Modèles", value: "19 configurations (No. 1 à No. 21)" },
      { label: "Finition", value: "Noir massif, similicuir" },
      { label: "Structure", value: "Métallique, tubes argentés, base sur roulettes" },
      { label: "Fonctions", value: "Bras robotique, bureau élévateur, fauteuil relax" },
      { label: "Garantie", value: "Garantie fournisseur" },
    ],
    variants: [
      {
        name: "No. 8 amélioré",
        hex: "#121318",
        image: "/images/gaming/space-capsule-nightstand/09-clean.jpg",
      },
      { name: "No. 3 renforcé", hex: "#101014" },
      { name: "No. 1 nouveau", hex: "#16171C" },
      { name: "No. 9 sofa électrique", hex: "#141519" },
      { name: "No. 10 électrique doux", hex: "#131418" },
      { name: "No. 11 mesh respirant", hex: "#1A1B20" },
    ],
    images: [
      "/images/gaming/space-capsule-nightstand/02.jpg",
      "/images/gaming/space-capsule-nightstand/03.jpg",
      "/images/gaming/space-capsule-nightstand/04.jpg",
      "/images/gaming/space-capsule-nightstand/05.jpg",
      "/images/gaming/space-capsule-nightstand/06.jpg",
      "/images/gaming/space-capsule-nightstand/07.jpg",
      "/images/gaming/space-capsule-nightstand/08.jpg",
    ],
    stock: 8,
    featured: false,
  },

  /* ——— Accessoires (imports AliExpress — sources en commentaire) ——— */

  {
    // Source : AliExpress item 1005012465719824 (écran gaming incurvé 2K 165 Hz)
    slug: "ecran-gaming-27",
    name: "Écran gaming incurvé 27\" — 2K QHD 165 Hz",
    category: "accessoires",
    priceCents: 54900,
    compareAtCents: 64900,
    badge: "bestseller",
    shortDescription:
      "Moniteur gaming incurvé 27 pouces 2K QHD, 165 Hz, 1 ms : immersion maximale, flou de mouvement réduit, compatibilité VESA pour votre cockpit.",
    keywords: [
      "écran gaming",
      "moniteur incurvé 27 pouces",
      "moniteur 165hz",
      "écran 2k qhd",
      "écran pc gaming",
      "moniteur e-sport",
    ],
    description:
      "L'écran gaming incurvé 27\" d'ElectroManiak place le joueur au centre de l'action : dalle QHD 2560×1440 d'une netteté remarquable, taux de rafraîchissement de 165 Hz pour une fluidité sans déchirure, temps de réponse de 1 ms pour des tirs instantanés. La courbure enveloppe le champ de vision, réduit la fatigue oculaire et amplifie l'immersion dans les FPS, la simulation et les jeux de course. Compatible VESA 100×100, il se fixe directement sur l'arche de vos cockpits ElectroManiak. Entrées HDMI et DisplayPort pour PC et consoles.",
    features: [
      "Dalle incurvée 27\" QHD 2560×1440",
      "165 Hz + temps de réponse 1 ms",
      "Adaptive-Sync (FreeSync/G-Sync compatible)",
      "Fixation VESA 100×100 pour cockpits et bras",
      "HDMI + DisplayPort, PC et consoles",
    ],
    specs: [
      { label: "Taille", value: "27 pouces incurvé" },
      { label: "Résolution", value: "2560×1440 (QHD)" },
      { label: "Rafraîchissement", value: "165 Hz" },
      { label: "Réponse", value: "1 ms MPRT" },
      { label: "Connectique", value: "HDMI · DisplayPort · Audio out" },
    ],
    variants: [
      { name: "Noir", hex: "#141519", image: "/images/gaming/ecran-gaming-27/01.jpg" },
    ],
    images: [],
    stock: 25,
    featured: true,
  },
  {
    // Source : AliExpress item 1005011703144935 (moniteur ultrawide incurvé)
    slug: "ecran-ultrawide-34",
    name: "Écran ultrawide incurvé 34\" — QHD 165 Hz",
    category: "accessoires",
    priceCents: 84900,
    compareAtCents: 99900,
    badge: "nouveau",
    shortDescription:
      "Moniteur ultrawide incurvé 34 pouces QHD 165 Hz : un seul panneau remplace deux écrans, immersion cinéma et productivité sans couture.",
    keywords: [
      "écran ultrawide",
      "moniteur 34 pouces",
      "moniteur incurvé",
      "écran gaming large",
      "ultrawide 165hz",
      "moniteur productivité",
    ],
    description:
      "L'ultrawide 34\" transforme le bureau en poste de pilotage : une seule dalle incurvée 21:9 remplace deux écrans et supprime les coutures. Le QHD 3440×1440 offre l'espace nécessaire pour la carte, le Discord et le stream sans jamais quitter l'action. Le 165 Hz et l'Adaptive-Sync garantissent la fluidité, la courbure douce enveloppe la vision pour un confort prolongé. Une fixation VESA permet de l'installer sur l'arche de la table e-sport ou du cockpit IMPERATOR.",
    features: [
      "Dalle ultrawide 34\" QHD 3440×1440 (21:9)",
      "165 Hz + Adaptive-Sync",
      "Courbure enveloppante anti-fatigue",
      "Picture-by-picture pour streamers",
      "Fixation VESA compatible cockpits",
    ],
    specs: [
      { label: "Taille", value: "34 pouces incurvé 21:9" },
      { label: "Résolution", value: "3440×1440 (UWQHD)" },
      { label: "Rafraîchissement", value: "165 Hz" },
      { label: "Connectique", value: "HDMI ×2 · DisplayPort · USB" },
      { label: "Pied", value: "Inclus + fixation VESA" },
    ],
    variants: [
      { name: "Noir", hex: "#17181C", image: "/images/gaming/ecran-ultrawide-34/01.jpg" },
    ],
    images: [],
    stock: 18,
    featured: true,
  },
  {
    // Source : AliExpress item 1005009866118491 (souris sans fil PAW3395)
    slug: "souris-gaming-sans-fil",
    name: "Souris gaming sans fil — capteur PAW3395, 26K DPI",
    category: "accessoires",
    priceCents: 14900,
    compareAtCents: 18900,
    badge: "promo",
    shortDescription:
      "Souris gaming sans fil légère au capteur PixArt PAW3395 : 26 000 DPI, double mode 2,4 GHz + Bluetooth, rechargeable pour un suivi instantané.",
    keywords: [
      "souris gaming sans fil",
      "souris PAW3395",
      "souris e-sport",
      "souris légère rechargeable",
      "souris 26000 dpi",
      "souris bluetooth gaming",
    ],
    description:
      "La souris sans fil d'ElectroManiak embarque le capteur PixArt PAW3395 reconnu par les joueurs e-sport : suivi jusqu'à 26 000 DPI, 650 IPS et polling élevé pour un aim pixel-perfect. Son châssis allégé et symétrique convient aux prises claw et fingertip, les switches optiques offrent un clic net et durable. Double connectivité 2,4 GHz (dongle USB inclus) et Bluetooth 5.0, batterie rechargeable USB-C pour des sessions sans interruption.",
    features: [
      "Capteur PixArt PAW3395 — 26 000 DPI",
      "Sans fil 2,4 GHz + Bluetooth 5.0",
      "Ultra légère, forme ergonomique e-sport",
      "Batterie rechargeable USB-C",
      "Switches optiques à réponse instantanée",
    ],
    specs: [
      { label: "Capteur", value: "PixArt PAW3395 optique" },
      { label: "Sensibilité", value: "26 000 DPI max · 650 IPS" },
      { label: "Connectivité", value: "2,4 GHz USB · Bluetooth 5.0" },
      { label: "Autonomie", value: "Rechargeable USB-C" },
      { label: "Compatible", value: "Windows · macOS · Linux" },
    ],
    variants: [
      { name: "Blanc", hex: "#F0F0EC", image: "/images/gaming/souris-gaming-sans-fil/01.jpg" },
      { name: "Noir", hex: "#15161A" },
    ],
    images: [],
    stock: 40,
    featured: true,
  },
  {
    // Source : AliExpress item 1005007135778855 (clavier mécanique sans fil RGB)
    slug: "clavier-mecanique-rgb",
    name: "Clavier mécanique sans fil — hot-swap, RGB, 75 %",
    category: "accessoires",
    priceCents: 21900,
    compareAtCents: 26900,
    badge: "nouveau",
    shortDescription:
      "Clavier mécanique 75 % sans fil : switches hot-swap, rétroéclairage RGB par touche, triple connexion (2,4 GHz, Bluetooth, USB-C) et molette de contrôle.",
    keywords: [
      "clavier mécanique gaming",
      "clavier sans fil hot-swap",
      "clavier rgb",
      "clavier 75 pourcent",
      "clavier bluetooth gaming",
      "clavier gamer",
    ],
    description:
      "Un clavier mécanique pensé pour le jeu et la frappe longue durée : format 75 % compact qui libère la souris, switches hot-swap remplaçables sans soudure, rétroéclairage RGB par touche avec effets synchronisés et molette de contrôle rotative pour le volume ou le zoom. Triple connexion sans fil (2,4 GHz, Bluetooth 5.1, USB-C filaire), cadence de frappe stable via gasket mount et mousse d'amortissement : chaque frappe est dense, profonde, précise.",
    features: [
      "Switches mécaniques hot-swap remplaçables",
      "RGB par touche + molette de contrôle",
      "Triple mode : 2,4 GHz · Bluetooth 5.1 · USB-C",
      "Structure gasket mount silencieuse",
      "Format 75 % compact gaming",
    ],
    specs: [
      { label: "Format", value: "75 % (touches dédiées F)" },
      { label: "Switches", value: "Hot-swap (pré-lubrifiés)" },
      { label: "Éclairage", value: "RGB par touche, effets animés" },
      { label: "Connexion", value: "2,4 GHz · Bluetooth 5.1 · USB-C" },
      { label: "Compatible", value: "Windows · macOS · PS5 · Xbox" },
    ],
    variants: [
      { name: "Gris & jaune", hex: "#8A8F96", image: "/images/gaming/clavier-mecanique-rgb/01.jpg" },
      { name: "Noir & blanc", hex: "#1A1B1F" },
    ],
    images: [],
    stock: 30,
    featured: true,
  },
  {
    // Source : AliExpress item 1005012763666224 (casque XIBERIA S21 7.1)
    slug: "casque-gaming-7-1",
    name: "Casque gaming 7.1 — surround, micro antibruit, RGB",
    category: "accessoires",
    priceCents: 17900,
    compareAtCents: 22900,
    badge: "promo",
    shortDescription:
      "Casque gaming filaire 7.1 : son surround immersif, micro à réduction de bruit, coussinets mémoire de forme et éclairage RGB pour PC et consoles.",
    keywords: [
      "casque gaming",
      "casque 7.1 surround",
      "casque micro antibruit",
      "casque pc ps5",
      "casque gamer rgb",
      "casque e-sport",
    ],
    description:
      "Le casque 7.1 d'ElectroManiak plonge le joueur dans une scène sonore directionnelle : les pas, les recharges et les véhicules se localisent avec précision dans FPS et battle royales. Les transducteurs larges délivrent des basses profondes sans écraser les voix, le micro pivotant à réduction de bruit isole votre voix du clavier. Coussinets mémoire de forme respirants et arceau ajusté pour les longues sessions, éclairage RGB animé et commande de volume en ligne. Compatible PC, PS5, Xbox et Switch via jack/USB.",
    features: [
      "Son virtuel 7.1 surround immersif",
      "Micro pivotant antibruit détachable",
      "Coussinets mémoire de forme respirants",
      "Éclairage RGB animé",
      "Compatible PC · PS5 · Xbox · Switch",
    ],
    specs: [
      { label: "Audio", value: "Surround 7.1 virtuel (USB)" },
      { label: "Transducteurs", value: "50 mm néodyme" },
      { label: "Micro", value: "Pivotant, antibruit, détachable" },
      { label: "Confort", value: "Mémoire de forme, arceau ajustable" },
      { label: "Connectique", value: "USB · Jack 3,5 mm" },
    ],
    variants: [
      { name: "Rouge & blanc", hex: "#C43B44", image: "/images/gaming/casque-gaming-7-1/01.jpg" },
      { name: "Noir", hex: "#131417" },
    ],
    images: [],
    stock: 25,
    featured: true,
  },
  {
    // Source : AliExpress item 1005009239548203 (tablette graphique HUION HS611)
    slug: "tablette-graphique-hs611",
    name: "Tablette graphique Huion HS611 — stylet sans batterie",
    category: "accessoires",
    priceCents: 24900,
    compareAtCents: 29900,
    badge: "nouveau",
    shortDescription:
      "Tablette graphique Huion HS611 10,1 pouces : stylet sans batterie 8192 niveaux de pression, zone active large, touches multimédia — dessin, design et stream.",
    keywords: [
      "tablette graphique",
      "huion hs611",
      "tablette dessin stylet",
      "tablette 8192 niveaux",
      "tablette streamer",
      "tablette design",
    ],
    description:
      "La tablette graphique Huion HS611 donne aux créateurs une surface active de 10,1 pouces dans un châssis ultra-fin : le stylet sans batterie PW517 restitue 8192 niveaux de pression et une inclinaison de ±60° pour un trait naturel, du croquis au lineart. Les touches express et la molette tactile accélèrent les raccourcis dans Photoshop, Clip Studio et OBS — idéale pour les streamers qui dessinent en live. Compatible Windows, macOS et Android via USB-C.",
    features: [
      "Zone active 10,1\" ultra-fine",
      "Stylet sans batterie — 8192 niveaux",
      "Touches express + molette tactile",
      "Compatible Windows, macOS, Android",
      "Parfaite pour dessin, retouche et stream",
    ],
    specs: [
      { label: "Zone active", value: "10,1 pouces (256×160 mm)" },
      { label: "Stylet", value: "PW517 sans batterie, 8192 niveaux" },
      { label: "Inclinaison", value: "±60° détectée" },
      { label: "Raccourcis", value: "8 touches express + molette" },
      { label: "Compatible", value: "Windows · macOS · Android" },
    ],
    variants: [
      { name: "Gris ardoise", hex: "#3E434C", image: "/images/gaming/tablette-graphique-hs611/01.jpg" },
    ],
    images: [],
    stock: 15,
    featured: true,
  },

];

/* ————————————————————————————————————————————————
   ACCÈS RAPIDE
———————————————————————————————————————————————— */

export const productsBySlug = Object.fromEntries(
  products.map((p) => [p.slug, p])
) as Record<string, Product>;

/** Variante d'une section, retrouvée dans le produit associé. */
export function sectionVariant(
  section: SectionConfig
): ProductVariant | undefined {
  return productsBySlug[section.productSlug]?.variants.find(
    (v) => v.name === section.variantName
  );
}

/** Cartes du carrousel 3D : une par variante photographiée (ordre des sections). */
export const carouselCards = sections.map((s) => {
  const product = productsBySlug[s.productSlug];
  const variant = product?.variants.find((v) => v.name === s.variantName);
  return {
    id: `${s.productSlug}::${s.variantName}`,
    sectionId: s.id,
    productSlug: s.productSlug,
    productName: product?.name ?? s.variantName,
    variantName: s.variantName,
    hex: variant?.hex ?? "#C02833",
    image: variant?.image,
    priceCents: product?.priceCents ?? 0,
  };
});

/** Accessoires : produits complémentaires du setup (écrans, souris, clavier…). */
export const accessories = products.filter(
  (p) => p.category === "accessoires"
);

