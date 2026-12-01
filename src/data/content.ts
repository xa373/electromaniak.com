/**
 * Contenus éditoriaux : héros, marquee, avantages, avis, FAQ.
 * (Modifiable sans toucher aux composants.)
 */

/* ——— Héros : services + actualité ——— */
export const heroEvents = [
  {
    date: "Délai 1 à 2 semaines",
    title: "Livraison à la porte",
    text: "Suivi de commande jusqu'à votre porte, en Suisse et en Europe.",
  },
  {
    date: "7j/7",
    title: "Support WhatsApp",
    text: "Conseils d'achat et suivi par nos spécialistes gaming.",
  },
];

export const heroNews = {
  badge: "Nouveau",
  text: "le cockpit IMPERATOR — massage thermique & zéro gravité — 6'990 CHF, finition blanche ou noire.",
  href: "#vedette",
};

/* ——— Bandeau néon défilant ——— */
export const marqueeItems = [
  "Livraison offerte dès 500 CHF",
  "Livraison à la porte — 1 à 2 semaines",
  "Garantie fournisseur incluse",
  "Retours sous 30 jours",
  "Support WhatsApp 7j/7",
];

/* ——— Avantages ——— */
export const advantages = [
  {
    icon: "truck",
    title: "Livraison à la porte",
    text: "Votre commande arrive à votre adresse avec suivi, en 1 à 2 semaines, en Suisse et en Europe.",
  },
  {
    icon: "shield",
    title: "Garantie fournisseur",
    text: "Chaque produit est couvert par la garantie de son fabricant : nous gérons votre dossier de A à Z.",
  },
  {
    icon: "rotate",
    title: "Retours 30 jours",
    text: "Changez d'avis : retour possible sous 30 jours, instructions et assistance fournies par notre équipe.",
  },
  {
    icon: "message",
    title: "Support WhatsApp 7j/7",
    text: "Conseils, compatibilité et suivi de commande en français, allemand et anglais.",
  },
] as const;

/* ——— Avis clients ——— */
export interface Review {
  name: string;
  city: string;
  stars: number;
  product: string;
  text: string;
}

export const reviews: Review[] = [
  {
    name: "Nicolas T.",
    city: "Lausanne",
    stars: 5,
    product: "Cockpit IMPERATOR — Finition blanche",
    text: "Le cockpit a transformé ma chambre de jeu : le massage thermique après trois heures de ranked, c'est une autre vie. Livré à ma porte en dix jours pile, monté en une après-midi.",
  },
  {
    name: "Lara B.",
    city: "Zurich",
    stars: 5,
    product: "Bureau gaming PC intégré RGB",
    text: "La config vit dans le bureau et le verre trempé la met en valeur avec les LED. Plus de tour qui traîne au sol, et le câblage est enfin propre.",
  },
  {
    name: "Marc V.",
    city: "Genève",
    stars: 4,
    product: "Cockpit e-sport — Frigate noir",
    text: "L'arche porte-écran est très stable et le siège inclinable est confortable. Une étoile de moins : deux semaines de délai. Mais le résultat valait l'attente.",
  },
  {
    name: "Aline D.",
    city: "Lyon",
    stars: 5,
    product: "Bureau PC intégré — Tiroir transparent",
    text: "Le tiroir transparent est une idée géniale : la machine disparaît quand je ne joue pas. Le conseil WhatsApp en français a tout rendu simple.",
  },
  {
    name: "Kevin M.",
    city: "Berne",
    stars: 5,
    product: "Table e-sport transparente — 130 cm",
    text: "Le watercooling visible sous la surface transparente fait son effet à chaque soirée. Garantie fournisseur comprise et un support WhatsApp qui répond vite.",
  },
  {
    name: "Sofia R.",
    city: "Lugano",
    stars: 5,
    product: "Tablette graphique Huion HS611",
    text: "La tablette graphique et l'écran QHD font un duo parfait pour mes streams de dessin. Livrée en dix jours, et un support WhatsApp qui répond vite.",
  },
];

export const reviewsSummary = {
  score: "4,9",
  count: "132 avis",
};

/* ——— FAQ (SEO : rassurer le monde de l'électronique & gaming) ——— */
export interface FaqItem {
  question: string;
  answer: string;
}

export const faq: FaqItem[] = [
  {
    question: "Quels sont les délais et les frais de livraison ?",
    answer:
      "Livraison à la porte : votre commande arrive directement à votre adresse, avec suivi. Le délai de livraison est de 1 à 2 semaines. Nous livrons en Suisse, en France, en Belgique et au Luxembourg, et la livraison est offerte dès 500 CHF d'achat. Le suivi de commande vous est envoyé par e-mail et WhatsApp dès l'expédition.",
  },
  {
    question: "Pourquoi le délai est-il de 1 à 2 semaines ?",
    answer:
      "Nous travaillons en direct avec nos fournisseurs partenaires : votre produit part de leur entrepôt et arrive chez vous sans intermédiaire. Ce modèle nous permet de proposer des équipements haut de gamme au meilleur prix ; en échange, l'expédition prend 1 à 2 semaines. Chaque étape — préparation, expédition, livraison — vous est notifiée.",
  },
  {
    question: "Quelle garantie couvre les produits ?",
    answer:
      "Tous nos produits sont couverts par la garantie fournisseur (12 à 24 mois selon le produit). En cas de panne ou de défaut, écrivez-nous sur WhatsApp ou à pro@electromaniak.com : nous ouvrons le dossier auprès du fournisseur, gérons l'échange ou la réparation et vous tenons informé jusqu'à la résolution. Vous n'avez qu'un seul interlocuteur : nous.",
  },
  {
    question: "Les produits sont-ils compatibles avec mon PC ou mes consoles ?",
    answer:
      "Oui. Nos cockpits et bureaux accueillent tout PC standard (ATX, micro-ATX, ITX) ainsi que les consoles : les plateaux reçoivent PS5 et Xbox Series X, les écrans proposent HDMI et DisplayPort, et les périphériques (souris, claviers, casques) sont plug-and-play en USB. En cas de doute, notre équipe vérifie la compatibilité de votre configuration avant expédition, par WhatsApp.",
  },
  {
    question: "Comment choisir entre un écran 27 pouces et un ultrawide 34 pouces ?",
    answer:
      "L'écran incurvé 27\" QHD 165 Hz est le standard e-sport : hauteur d'image homogène, visée précise en FPS, distance de jeu idéale de 60 à 80 cm. L'ultrawide 34\" 21:9 remplace deux écrans : champ de vision élargi en course et simulation, et productivité sans couture pour le streaming et la création. En cas de doute, notre équipe vous conseille par WhatsApp selon votre espace et vos jeux.",
  },
  {
    question: "Comment se passe une commande sur le site ?",
    answer:
      "Vous composez votre panier puis remplissez le formulaire de commande (nom, adresse de livraison, e-mail). Aucun paiement n'est prélevé en ligne : nous vous confirmons la commande par e-mail ou WhatsApp sous 24 h, organisons l'expédition et convenons ensemble du règlement. Un conseiller vérifie chaque commande (compatibilité, tailles, finitions) avant validation.",
  },
  {
    question: "Vos prix incluent-ils la TVA ?",
    answer:
      "Les prix sont affichés en CHF, avec la livraison offerte dès 500 CHF d'achat. Pour les livraisons hors de Suisse, la TVA locale et les éventuels frais de dédouanement sont perçus selon les règles du pays de livraison : aucun frais caché n'est ajouté par ElectroManiak.",
  },
  {
    question: "Puis-je retourner un produit ?",
    answer:
      "Oui : vous avez 30 jours pour changer d'avis. Contactez-nous d'abord par WhatsApp ou par e-mail : nous vous transmettons les instructions de retour du fournisseur et suivons votre dossier jusqu'au remboursement. Les produits doivent être retournés dans leur emballage d'origine.",
  },
  {
    question: "Les produits sont-ils de qualité ? Comment sont-ils sélectionnés ?",
    answer:
      "Chaque référence est choisie par notre équipe gaming : fournisseurs référencés, contrôle qualité à l'expédition, photos réelles du produit. Écrans, souris, claviers, casques : nos accessoires sont sélectionnés pour s'assembler parfaitement à vos cockpits et bureaux — un setup cohérent, sans mauvaise surprise de compatibilité.",
  },
  {
    question: "Quelles finitions et configurations sont disponibles ?",
    answer:
      "Cockpit IMPERATOR : finition blanche ou noire. Cockpit e-sport : Frigate noir ou blanc. Bureaux PC intégrés : noir ou blanc, classiques ou motorisés. Table e-sport : 110 à 180 cm. Space Capsule : 19 configurations. Accessoires : écrans incurvés 27\" et ultrawide 34\", souris noire ou blanche, claviers deux coloris, casques et tablette graphique.",
  },
  {
    question: "Comment entretenir un bureau PC intégré ou un watercooling visible ?",
    answer:
      "Les surfaces en verre trempé se nettoient avec un chiffon microfibre et un nettoyant sans alcool. Pour le refroidissement liquide visible, un contrôle annuel du niveau et une purge tous les 24 mois suffisent : notre support vous guide pas à pas par WhatsApp (vérification, remplissage, purge). Les filtres à poussière des bureaux se dépoussièrent chaque trimestre.",
  },
  {
    question: "Comment vous contacter ?",
    answer:
      "Par WhatsApp au +41 75 341 43 20 (7j/7, réponse rapide) ou par e-mail à pro@electromaniak.com. Conseils d'achat, compatibilité, suivi de commande et SAV : tout passe par un canal unique, en français, allemand ou anglais.",
  },
];
