/**
 * ELECTROMANIAK MAGAZINE — guides, astuces et entretien (SEO + réassurance).
 * Chaque article est rendu dans un Dialog lecteur ; aucun fichier statique
 * requis. Modifiable sans toucher aux composants.
 */

export interface ArticleSection {
  heading?: string;
  paragraphs: string[];
}

export interface Article {
  slug: string;
  title: string;
  /** Titre SEO ≤ 60 caractères */
  seoTitle: string;
  category: "Guide d'achat" | "Astuces" | "Ergonomie" | "Entretien" | "Comparatif" | "Actualité" | "GTA VI";
  date: string;
  /** Date ISO pour le JSON-LD */
  dateIso: string;
  readMinutes: number;
  excerpt: string;
  keywords: string[];
  /** Image de couverture (chemin public) */
  cover: string;
  /** Texte alternatif de la couverture */
  coverAlt: string;
  sections: ArticleSection[];
  /** Conclusion courte (bandeau vert) */
  takeaway: string;
}

export const articles: Article[] = [
  {
    slug: "gta-vi-lancement-ce-qui-change-pour-votre-setup",
    title: "GTA VI est sorti : ce que le retour à Vice City change pour votre setup",
    seoTitle: "GTA VI : le lancement et votre setup gaming",
    category: "GTA VI",
    date: "28 novembre 2026",
    dateIso: "2026-11-28",
    readMinutes: 6,
    excerpt:
      "Lucia et Jason, les néons de Vice City, des sessions qui s'étirent : le lancement de GTA VI est l'événement de l'année — voici comment transformer votre pièce pour l'accompagner.",
    keywords: [
      "gta 6",
      "gta vi lancement",
      "setup gaming gta 6",
      "vice city",
      "bureau gaming rgb",
      "cockpit gaming",
    ],
    cover: "/images/gaming/bureau-pc-rgb/03.jpg",
    coverAlt: "Bureau gaming RGB aux éclairages néon, ambiance Vice City",
    sections: [
      {
        paragraphs: [
          "C'est l'événement que la planète gaming attendait depuis des années : GTA VI est enfin là, et avec lui le retour des néons de Vice City, des toits de Leonida et des nuits infinies. Lucia et Jason s'installent sur nos écrans — et, très vite, une évidence s'impose : un jeu de cette ampleur mérite mieux qu'un vieux bureau et un écran fatigué.",
        ],
      },
      {
        heading: "L'ambiance Vice City mérite un digne écrin",
        paragraphs: [
          "GTA VI est un jeu de lumière : crépuscules orange, enseignes néon, reflets sur l'asphalte mouillé. C'est exactement le langage visuel d'un bureau PC intégré RGB — la machine derrière le verre trempé, l'éclairage synchronisé avec la scène. Quand votre setup respire la même ambiance que le jeu, l'immersion change complètement de dimension.",
        ],
      },
      {
        heading: "Des sessions longues : le confort n'est plus optionnel",
        paragraphs: [
          "Les mondes ouverts de Rockstar ne se jouent pas en quarante minutes. Trois heures de mission, un trajet en voiture sportive, une session photo au sommet d'un gratte-ciel : votre poste doit vous porter, pas vous fatiguer. Siège à massage thermique et zéro gravité du cockpit IMPERATOR, position inclinable de la capsule e-sport, ou la Space Capsule pour jouer allongé : choisissez selon votre façon de jouer.",
        ],
      },
      {
        heading: "Notre sélection pour le lancement",
        paragraphs: [
          "Pour accompagner le raz-de-marée GTA VI, trois configurations sortent du lot : le bureau PC intégré RGB pour la pièce polyvalente, la table e-sport transparente à watercooling pour le grand spectacle, et le cockpit IMPERATOR pour ceux qui veulent le sommet absolu. Nos conseillers vous aident à choisir par WhatsApp — et la livraison à la porte prend 1 à 2 semaines, le temps de finir vos dernières missions sur GTA V.",
        ],
      },
    ],
    takeaway:
      "GTA VI est sorti : donnez-lui l'écrin qu'il mérite. Bureau RGB pour l'ambiance néon, cockpit pour l'immersion totale — livrés en 1 à 2 semaines à votre porte.",
  },
  {
    slug: "gta-vi-config-pc-reglages",
    title: "GTA VI sur PC : réglages graphiques et configuration pour tout faire tourner",
    seoTitle: "GTA VI PC : réglages et config recommandée",
    category: "GTA VI",
    date: "26 novembre 2026",
    dateIso: "2026-11-26",
    readMinutes: 7,
    excerpt:
      "Résolution, upscaling, ombres, reflets de Vice City : les réglages qui font la différence sur GTA VI, et la configuration pour en profiter à 1440p et 165 Hz sans compromis.",
    keywords: [
      "gta 6 pc",
      "gta vi configuration",
      "réglages graphiques gta 6",
      "fps gta 6",
      "écran 165hz gta",
      "upscaling dlss fsr",
    ],
    cover: "/images/banners/pc-ecrans-audio.webp",
    coverAlt: "PC gamer, écran incurvé et casque audio dans un décor de Noël rouge et or",
    sections: [
      {
        paragraphs: [
          "GTA VI pousse les GPU dans leurs derniers retranchements : densité de trafic, météo dynamique, reflets en temps réel sur toute la ville. Pour profiter du spectacle sans regarder un compteur d'images, il faut à la fois une configuration bien pensée et les bons réglages en jeu. Voici la méthode que nous appliquons sur nos stations de démonstration.",
        ],
      },
      {
        heading: "La base : machine et stockage",
        paragraphs: [
          "Un monde ouvert moderne vit deux fois plus vite sur un SSD NVMe que sur un disque classique : chargements de districts quasi invisibles, streaming de textures fluide. Comptez aussi un GPU avec suffisamment de mémoire vidéo pour la 1440p, et un refroidissement à la hauteur — c'est précisément le rôle des châssis grand format de nos tables e-sport, où le refroidissement liquide visible garde les composants au frais pendant les longues sessions.",
        ],
      },
      {
        heading: "Les réglages qui comptent vraiment",
        paragraphs: [
          "Sur un jeu de cette envergure, tout mettre en « Ultra » coûte cher en images par seconde pour un gain visuel souvent invisible. Notre ordre de priorité : résolution native et échelle de rendu d'abord, upscaling intelligent (DLSS/FSR) en qualité ensuite, puis ombres et reflets — les deux réglages qui définissent l'ambiance néon de Vice City. Herbes, fouillis lointain et effets secondaires se réduisent sans douleur.",
        ],
      },
      {
        heading: "Viser la fluidité : 165 Hz et VRR",
        paragraphs: [
          "La différence entre 60 et 165 Hz se sent immédiatement en voiture, dans les trafics denses et les poursuites : le flou de mouvement s'efface, la réactivité de la conduite monte d'un cran. Activez l'Adaptive-Sync (G-Sync/FreeSync) pour supprimer toute déchirure, et laissez le VRR lisser les chutes ponctuelles. C'est exactement le profil de nos écrans 27\" QHD 165 Hz et ultrawide 34\".",
        ],
      },
    ],
    takeaway:
      "SSD NVMe, upscaling en qualité, ombres et reflets au max, 165 Hz avec VRR : la recette GTA VI que nos stations appliquent par défaut.",
  },
  {
    slug: "gta-vi-ultrawide-ou-165hz",
    title: "GTA VI : ultrawide 34\" ou 27\" 165 Hz — quel écran pour Vice City ?",
    seoTitle: "GTA VI : ultrawide ou 165 Hz, quel écran ?",
    category: "GTA VI",
    date: "24 novembre 2026",
    dateIso: "2026-11-24",
    readMinutes: 5,
    excerpt:
      "Champ de vision cinématographique sur les autoroutes de Leonida ou fluidité maximale dans les poursuites ? Le comparatif d'écrans version GTA VI.",
    keywords: [
      "gta 6 écran",
      "ultrawide gta vi",
      "écran 165hz",
      "21:9 gaming",
      "meilleur écran gta 6",
    ],
    cover: "/images/banners/setup-ecrans.webp",
    coverAlt: "Triple écrans incurvés, clavier RVB et cadeaux dans un décor de Noël rouge et vert",
    sections: [
      {
        paragraphs: [
          "GTA VI est le jeu parfait pour se poser la question : l'ultrawide 34\" offre un horizon qui déborde du champ de vision, le 27\" 165 Hz répond au quart de tour dans les poursuites. Les deux visions du jeu sont légitimes — elles correspondent à deux façons de jouer.",
        ],
      },
      {
        heading: "L'ultrawide 34\" : la bande-annonce en permanence",
        paragraphs: [
          "En 21:9, le coucher de soleil sur Vice City occupe votre périphérie : la conduite devient cinématographique, les rétroviseurs s'affichent naturellement en bord d'écran, et le mode photo devient irrésistible. C'est aussi l'écran des créateurs : timeline de montage à droite, jeu à gauche. Son compromis : il faut le recul nécessaire (65 cm minimum) et une machine capable d'alimenter les pixels supplémentaires.",
        ],
      },
      {
        heading: "Le 27\" QHD 165 Hz : la précision avant tout",
        paragraphs: [
          "Si vos sessions basculent vite vers le compétitif — courses entre amis, modes en ligne, du FPS entre deux missions — le 27\" QHD à 165 Hz garde l'avantage : image homogène au centre du regard, latence de perception minimale, densité de pixels confortable. C'est l'écran du polyvalent, celui qui traverse les jeux sans jamais décevoir.",
        ],
      },
      {
        heading: "La réponse des conseillers",
        paragraphs: [
          "Notre règle : joueur cinématographique et créateur → ultrawide 34\". Joueur polyvalent qui aime aussi la compétition → 27\" 165 Hz. Et pour ceux qui veulent les deux mondes, la table e-sport transparente accepte l'écran incurvé principal et un secondaire : GT en 21:9, carte et streaming sur le second écran.",
        ],
      },
    ],
    takeaway:
      "Cinématique → ultrawide 34\". Polyvalence et compétition → 27\" QHD 165 Hz. Les deux sont en stock, livrés en 1 à 2 semaines.",
  },
  {
    slug: "actualite-gaming-tendances-setups",
    title: "Actualité gaming : les jeux qui tournent sur nos setups ce mois-ci",
    seoTitle: "Actualité gaming : les jeux du moment et leurs setups",
    category: "Actualité",
    date: "21 novembre 2026",
    dateIso: "2026-11-21",
    readMinutes: 5,
    excerpt:
      "GTA VI fait tout trembler, mais le mois est riche : sim racing, FPS compétitifs, simulateurs de vol. Le panorama de ce que jouent les possesseurs de vrais setups.",
    keywords: [
      "actualité jeux vidéo",
      "jeux du moment",
      "setup sim racing",
      "fps compétitif",
      "simulateur de vol",
      "tendance gaming",
    ],
    cover: "/images/banners/cadeaux-gaming.webp",
    coverAlt: "Fauteuil gaming, clavier RVB et cadeaux entourés de sapins de Noël",
    sections: [
      {
        paragraphs: [
          "Impossible d'ouvrir un fil gaming sans tomber sur GTA VI — et c'est normal : le retour à Vice City absorbe toutes les conversations. Mais le mois de novembre est aussi celui des jeux qui profitent d'un vrai setup : course, vol, visée compétitive. Le tour du propriétaire.",
        ],
      },
      {
        heading: "Sim racing : le cockpit reprend du service",
        paragraphs: [
          "Entre les mises à jour des grands titres de course et l'effet d'entraînement GTA VI derrière un volant, la simulation est en pleine forme. C'est le domaine où un cockpit complet change tout : écrans suspendus à hauteur de regard, pédalier stable, position basse type baquet. Nos clients IMPERATOR mènent leurs rallyes entre deux missions de Leonida.",
        ],
      },
      {
        heading: "FPS et compétitif : la fluidité reste reine",
        paragraphs: [
          "Sur Counter-Strike 2, Valorant ou les dernières itérations Call of Duty, une chose ne change jamais : le 165 Hz bat le beau décor. Les joueurs qui montent une station complète le font d'abord pour ça — écran rapide, souris à capteur haut de gamme, clavier réactif, et un bureau qui garde tout sous la main.",
        ],
      },
      {
        heading: "Simulation de vol et grands mondes",
        paragraphs: [
          "Microsoft Flight Simulator et les mondes ouverts partagent le même appétit : GPU costaud, écran large, position confortable pour les longues croisières. L'ultrawide 34\" s'impose ici comme l'évidence, souvent accroché à une arche de cockpit — le poste de pilotage domestique idéal.",
        ],
      },
    ],
    takeaway:
      "GTA VI domine l'actualité, mais sim racing, FPS et simulation de vol définissent les vrais setups. À chacun son poste — nous vous aidons à l'assembler.",
  },
  {
    slug: "sim-racing-cockpit-maison",
    title: "Sim racing à la maison : monter un cockpit de course qui change tout",
    seoTitle: "Sim racing : monter son cockpit de course maison",
    category: "Guide d'achat",
    date: "18 novembre 2026",
    dateIso: "2026-11-18",
    readMinutes: 6,
    excerpt:
      "Volant, pédales, écrans suspendus : le guide pour transformer un coin du salon en poste de pilotage digne d'Assetto Corsa et des derniers titres de course.",
    keywords: [
      "sim racing",
      "cockpit de course",
      "cockpit triple écran",
      "setup course gaming",
      "volant gaming",
      "assetto corsa",
    ],
    cover: "/images/gaming/cockpit-cluvens-imperator/04.jpg",
    coverAlt: "Cockpit gaming IMPERATOR avec support multi-écrans",
    sections: [
      {
        paragraphs: [
          "Le sim racing est la discipline qui justifie à elle seule un cockpit : personne ne joue à la course sérieusement sur une chaise de salle à manger. Position baquet, écrans à hauteur de regard, pédales qui ne bougent pas d'un millimètre — voici comment monter un poste de pilotage cohérent, sans transformer votre pièce en atelier.",
        ],
      },
      {
        heading: "La position d'abord",
        paragraphs: [
          "En course, tout part de la posture : hanches calées, distance volant-épaule constante, ligne de visée droite vers l'horizon de la piste. Un cockpit comme l'IMPERATOR règle ces trois axes indépendamment — siège inclinable, arche porte-écran ajustable, repose-pieds stable. Le massage thermique devient précieux après une finiale de deux heures.",
        ],
      },
      {
        heading: "Un écran ou trois ?",
        paragraphs: [
          "Le triple écran reste la référence absolue de la visée en courbe : la sortie du virage se lit dans les écrans latéraux, pas dans l'imagination. Mais il exige du recul et un GPU costaud. L'alternative maligne : un ultrawide 34\" suspendu à l'arche — 80 % de l'immersion pour une installation bien plus simple. Notre table e-sport transparente accepte les deux configurations.",
        ],
      },
      {
        heading: "La logistique qui sauve",
        paragraphs: [
          "Un cockpit vit dans la pièce : choisissez une zone de 2 m × 2 m, prévoyez les passages de câbles le long des tubes, et une multiprise commandable pour tout allumer d'un geste. Nos conseillers vous guident par WhatsApp avant l'achat — taille de pièce, recul nécessaire, choix de l'écran — pour que la livraison à la porte soit la seule étape qui reste.",
        ],
      },
    ],
    takeaway:
      "Posture, écran suspendu, logistique réfléchie : trois décisions qui transforment le sim racing à la maison. Le cockpit fait le reste.",
  },
  {
    slug: "choisir-ecran-gaming-2026",
    title: "Bien choisir son écran gaming : 2K, 165 Hz, incurvé ou ultrawide ?",
    seoTitle: "Écran gaming : 2K, 165 Hz, incurvé ou ultrawide ?",
    category: "Guide d'achat",
    date: "12 novembre 2026",
    dateIso: "2026-11-12",
    readMinutes: 6,
    excerpt:
      "Dalle, résolution, taux de rafraîchissement, courbure : le guide clair pour choisir l'écran qui correspond à vos jeux, votre espace et votre budget.",
    keywords: [
      "choisir écran gaming",
      "écran 165hz",
      "moniteur 2k qhd",
      "ultrawide gaming",
      "écran incurvé",
    ],
    cover: "/images/gaming/ecran-gaming-27/01.jpg",
    coverAlt: "Écran gaming incurvé 27 pouces présenté de trois quarts",
    sections: [
      {
        paragraphs: [
          "L'écran est l'élément que vos yeux regardent pendant des centaines d'heures : c'est le dernier maillon entre votre GPU et votre victoire. Pourtant, entre les dalles VA, IPS et TN, les courbures 1000R à 1800R et les taux de rafraîchissement qui grimpent, le choix devient vite opaque. Voici la méthode que nos conseillers appliquent à chaque demande, résumée en quatre questions.",
        ],
      },
      {
        heading: "1. Quelle résolution pour quelle taille ?",
        paragraphs: [
          "Le duo le plus équilibré reste le 27 pouces en QHD (2560×1440) : la densité de pixels est confortable à 60–80 cm, les textures sont nettes sans forcer le GPU, et les 165 Hz restent accessibles à la plupart des configurations. Le 1080p garde du sens en 24\" pour le e-sport pur, tandis que le 4K n'a d'intérêt qu'en 32\" et au-delà, avec une machine capable de l'alimenter.",
        ],
      },
      {
        heading: "2. Pourquoi 165 Hz changent tout",
        paragraphs: [
          "Entre 60 et 165 Hz, la fluidité n'est pas un détail cosmétique : le délai de perception diminue, le flou de mouvement s'efface et le suivi des cibles devient plus naturel. Associez toujours un taux de rafraîchissement élevé à l'Adaptive-Sync (FreeSync/G-Sync) pour supprimer les déchirures. Le gain est immédiat en FPS, en battle royale et en course.",
        ],
      },
      {
        heading: "3. Incurvé ou ultrawide ?",
        paragraphs: [
          "L'incurvé 27\" enveloppe la vision et réduit la fatigue sur les longues sessions : c'est le standard du joueur polyvalent. L'ultrawide 34\" 21:9 remplace deux écrans : le champ s'élargit en course et en simulation, et le stream devient plus simple (jeu à gauche, OBS et chat à droite). Attention à la profondeur du bureau : un ultrawide demande au moins 65 cm de recul.",
        ],
      },
      {
        heading: "4. La connectique et le support",
        paragraphs: [
          "Vérifiez HDMI 2.0 minimum, DisplayPort 1.4 pour le 165 Hz en QHD, et une fixation VESA 100×100 si vous prévoyez un bras ou une arche de cockpit — c'est le cas de tous les écrans vendus par ElectroManiak. Un hub USB et une sortie casque simplifient le quotidien.",
        ],
      },
    ],
    takeaway:
      "Le bon écran : 27\" QHD 165 Hz pour le polyvalent, ultrawide 34\" pour la course et la création. Commandez, testez 30 jours chez vous avant de trancher.",
  },
  {
    slug: "bureau-pc-integre-ou-cockpit",
    title: "Bureau PC intégré ou cockpit complet : quelle station pour votre espace ?",
    seoTitle: "Bureau PC intégré ou cockpit : que choisir ?",
    category: "Comparatif",
    date: "4 novembre 2026",
    dateIso: "2026-11-04",
    readMinutes: 5,
    excerpt:
      "Chambre, salon, bureau dédié : trois scénarios réels, trois stations recommandées. Le comparatif honnête pour investir au bon endroit.",
    keywords: [
      "bureau pc intégré",
      "cockpit gaming",
      "station e-sport",
      "comparatif setup gaming",
      "bureau gaming",
    ],
    cover: "/images/gaming/bureau-pc-rgb/02-clean.jpg",
    coverAlt: "Bureau gaming PC intégré RGB avec LED visibles",
    sections: [
      {
        paragraphs: [
          "La question revient chaque semaine par WhatsApp : « je dois choisir entre un bureau PC intégré et un cockpit complet ». Les deux approches visent le même résultat — un poste de jeu propre, immersif, sans tour qui traîne — mais elles n'occupent pas le même espace et ne répondent pas au même usage.",
        ],
      },
      {
        heading: "Le bureau PC intégré : le roi des petits espaces",
        paragraphs: [
          "Quand la machine vit dans le plateau (RGB sur verre trempé) ou dans le tiroir transparent, la pièce gagne un mètre carré et le câblage disparaît. C'est la solution idéale pour une chambre ou un salon partagé : le bureau reste un bureau le jour, et devient une station e-sport la nuit. Comptez 100 à 160 cm de large selon la pièce.",
        ],
      },
      {
        heading: "Le cockpit : l'immersion avant tout",
        paragraphs: [
          "L'IMPERATOR et la capsule e-sport changent la posture : écrans suspendus à hauteur de regard, siège inclinable, massage thermique et zéro gravité sur l'IMPERATOR. L'expérience est incomparable en simulation, en course et en session longue — mais il faut lui dédié un vrai espace, idéalement 2 m × 2 m.",
        ],
      },
      {
        heading: "Et si vous hésitez encore",
        paragraphs: [
          "Règle simple appliquée par nos conseillers : espace dédié au jeu + sessions de plus de 3 heures = cockpit. Pièce polyvalente + usage mixte travail/jeu = bureau PC intégré. Et pour la chambre, la Space Capsule à bras robotique reste imbattable au mètre carré près.",
        ],
      },
    ],
    takeaway:
      "Espace polyvalent → bureau PC intégré. Espace dédié et longues sessions → cockpit. Mesurez d'abord, commandez ensuite.",
  },
  {
    slug: "ergonomie-longues-sessions",
    title: "Ergonomie e-sport : jouer 4 heures sans douleur",
    seoTitle: "Ergonomie gaming : jouer longtemps sans douleur",
    category: "Ergonomie",
    date: "27 octobre 2026",
    dateIso: "2026-10-27",
    readMinutes: 5,
    excerpt:
      "Réglages de siège, hauteur d'écran, pauses et éclairage : le protocole anti-tension appliqué par nos techniciens à chaque installation.",
    keywords: [
      "ergonomie gaming",
      "posture e-sport",
      "fatigue oculaire écran",
      "réglage siège gaming",
      "TMS gaming",
    ],
    cover: "/images/gaming/cockpit-space-capsule/01-clean.jpg",
    coverAlt: "Siège gaming inclinable avec arche porte-écran",
    sections: [
      {
        paragraphs: [
          "Les douleurs du poignet, du cou et du bas du dos ne sont pas une fatalité du gamer : ce sont des erreurs de réglage. À chaque installation, nos techniciens appliquent le même protocole en quatre étapes — le voici, applicable en dix minutes chez vous.",
        ],
      },
      {
        heading: "Étape 1 — Le siège avant l'écran",
        paragraphs: [
          "Hanche légèrement plus haute que les genoux, pieds à plat, lombaires soutenus sans creuser le dos. Les accoudoirs se règlent pour que les avant-bras reposent à 90° : si vos épaules montent, l'accoudoir est trop haut. Sur les cockpits, activez l'appui lombaire dynamique et évitez de jouer affaissé plus de 20 minutes.",
        ],
      },
      {
        heading: "Étape 2 — L'écran à hauteur de regard",
        paragraphs: [
          "Le tiers supérieur de la dalle doit affronter votre regard droit devant. Un écran trop bas courbe la nuque ; trop haut, elle se tends. Les arches de nos cockpits sont réglables pour ça. Distance : 60–80 cm en 27\", 80–100 cm en ultrawide.",
        ],
      },
      {
        heading: "Étape 3 — Souris et clavier",
        paragraphs: [
          "Le clavier se place à 10–15 cm du bord, la souris à côté, sans pivoter le poignet. Les joueurs qui veulent aller plus loin adoptent une prise claw détendue et un grip léger : la tension inutile est la première cause de TMS du gamer.",
        ],
      },
      {
        heading: "Étape 4 — Rythme et lumière",
        paragraphs: [
          "La règle 20-20-20 toutes les 20 minutes (regarder à 20 pieds pendant 20 secondes) reste la plus efficace contre la fatigue visuelle. Ajoutez une lumière d'ambiance derrière l'écran — le RGB indirect remplit parfaitement ce rôle — et gardez la pièce ni plongée dans le noir ni surexposée.",
        ],
      },
    ],
    takeaway:
      "Siège réglé, écran à hauteur, poignet détendu, lumière indirecte : quatre réglages qui valent tous les coussins du monde.",
  },
  {
    slug: "entretenir-watercooling-visible",
    title: "Watercooling visible : l'entretien malin de votre config transparente",
    seoTitle: "Entretien watercooling visible : le guide",
    category: "Entretien",
    date: "18 octobre 2026",
    dateIso: "2026-10-18",
    readMinutes: 4,
    excerpt:
      "Niveau, couleur du liquide, purge et dépoussiérage : le calendrier d'entretien simple qui garde votre table e-sport transparente impeccable.",
    keywords: [
      "entretien watercooling",
      "refroidissement liquide",
      "table gaming transparente",
      "purge aio",
      "nettoyage pc gaming",
    ],
    cover: "/images/gaming/table-e-sport-transparente/01-clean.jpg",
    coverAlt: "Table e-sport transparente avec watercooling visible",
    sections: [
      {
        paragraphs: [
          "Le refroidissement liquide visible est la signature des tables e-sport transparentes : loops colorés, réservoir lumineux, bulles qui montent en douceur. Ce spectacle demande un minimum d'attention — trois gestes simples par an suffisent à le garder impeccable.",
        ],
      },
      {
        heading: "Trimestriel — dépoussiérer et observer",
        paragraphs: [
          "Passez un chiffon microfibre sur le verre trempé avec un nettoyant sans alcool, dépoussiérez les grilles et les ventilateurs à l'air comprimé (radiateur d'abord). Profitez-en pour observer le liquide : une couleur homogène est saine ; une teinte laiteuse ou des particules annoncent un changement de liquide.",
        ],
      },
      {
        heading: "Annuel — niveau et top-up",
        paragraphs: [
          "Le niveau baisse naturellement par évaporation à travers les tubes : complétez le réservoir avec le même liquide que celui d'origine (jamais de mélange de marques). Vérifiez aussi le serrage des colliers et l'absence de dépôt dans le réservoir.",
        ],
      },
      {
        heading: "Tous les 24 mois — la purge complète",
        paragraphs: [
          "Vidange, rinçage à l'eau distillée, remplissage : c'est l'intervention qui redonne au loop sa transparence d'origine. Notre support vous guide pas à pas par WhatsApp pour la vidange, le rinçage et le remplissage en toute sécurité.",
        ],
      },
    ],
    takeaway:
      "Trois gestes par an : dépoussiérer, vérifier le niveau, purger tous les deux ans. Votre watercooling reste une pièce maîtresse, pas une corvée.",
  },
  {
    slug: "cabler-setup-pro",
    title: "Astuce : câbler son setup comme un pro en une après-midi",
    seoTitle: "Câbler son setup gaming comme un pro",
    category: "Astuces",
    date: "9 octobre 2026",
    dateIso: "2026-10-09",
    readMinutes: 5,
    excerpt:
      "Plan de câblage, gaines, velcros et hubs USB : la méthode d'atelier pour un setup propre, silencieux et facile à maintenir.",
    keywords: [
      "câblage setup gaming",
      "cache câbles bureau",
      "organiser câbles pc",
      "setup propre",
      "gestion câbles",
    ],
    cover: "/images/gaming/bureau-pc-tiroir/02.jpg",
    coverAlt: "Bureau PC intégré avec câblage organisé dans le tiroir",
    sections: [
      {
        paragraphs: [
          "Un beau setup se juge d'abord par son câblage : derrière le verre trempé et les LED, un câble qui pend détruit l'effet. La bonne nouvelle : une après-midi et 30 francs d'accessoires suffisent pour un résultat d'atelier.",
        ],
      },
      {
        heading: "1. Débrancher, cartographier, recompter",
        paragraphs: [
          "Tout débrancher, lister chaque câble et son trajet réel (PC → écran, PC → hub, hub → périphériques). Vous supprimez généralement 20 % des câbles à cette étape : rallonges obsolètes, doublons d'alimentation, HDMI resté de l'ancienne console.",
        ],
      },
      {
        heading: "2. Un hub, un chemin",
        paragraphs: [
          "Regroupez les périphériques (souris, clavier, casque, webcam) sur un hub USB fixé sous le plateau. Un seul câble remonte vers le PC : c'est le secret des photos de setup impeccables. Les bureaux PC intégrés d'ElectroManiak disposent de passe-câbles dédiés et d'un port d'accès en façade pensés pour ça.",
        ],
      },
      {
        heading: "3. Velcro partout, colliers rilsan jamais",
        paragraphs: [
          "Les bandes velcro réutilisables remplacent les colliers plastiques : vous ajustez sans couper. Regroupez par familles (alimentation, vidéo, USB), en separant les câbles HDMI/DP des blocs d'alimentation pour éviter les parasites à l'écran.",
        ],
      },
      {
        heading: "4. La règle du couloir",
        paragraphs: [
          "Tous les câbles suivent un seul « couloir » vertical depuis le plateau jusqu'à la multiprise au sol. Zéro câble qui traverse l'espace de jambe, zéro boucle pendante. Les tubes argentés de la Space Capsule et les pieds en Z des bureaux offrent des points d'ancrage naturels.",
        ],
      },
    ],
    takeaway:
      "Cartographier, regrouper au hub, velcro par familles, un seul couloir vertical : l'après-midi qui change le quotidien.",
  },
  {
    slug: "rgb-sante-visuelle",
    title: "RGB et santé visuelle : régler l'éclairage sans fatiguer les yeux",
    seoTitle: "RGB et fatigue oculaire : bien régler son setup",
    category: "Astuces",
    date: "2 octobre 2026",
    dateIso: "2026-10-02",
    readMinutes: 4,
    excerpt:
      "Lumière d'ambiance, flicker-free, lumière bleue : comment garder l'esthétique néon sans payer le prix en fin de session.",
    keywords: [
      "rgb fatigue oculaire",
      "lumiere bleue ecran",
      "eclairage setup gaming",
      "flicker free",
      "ambiance rgb",
    ],
    cover: "/images/gaming/bureau-pc-rgb/03.jpg",
    coverAlt: "Bureau PC RGB éclairé avec lumière d'ambiance",
    sections: [
      {
        paragraphs: [
          "Le RGB n'est pas l'ennemi des yeux : mal réglé, il l'est. La différence tient à trois réglages que nous recommandons systématiquement pour tout bureau PC intégré ou cockpit.",
        ],
      },
      {
        heading: "Le RGB derrière, jamais devant",
        paragraphs: [
          "La lumière doit rester indirecte : bandes LED posées derrière l'écran ou sous le plateau, face au mur. L'œil ne capte jamais les LED frontalement, mais le mur absorbe et rediffuse une teinte douce qui réduit le contraste noir/blanc — première cause de fatigue en session nocturne.",
        ],
      },
      {
        heading: "Calibrer l'écran : luminosité et température",
        paragraphs: [
          "Écran réglé à la luminosité de la pièce (pas au maximum), température de couleur vers 5000K le soir, réduction de lumière bleue activée après le coucher du soleil. Tous nos écrans embarquent le flicker-free : vérifiez qu'il est actif dans le menu OSD.",
        ],
      },
      {
        heading: "Le contraste maîtrisé",
        paragraphs: [
          "Jouer dans le noir complet force la pupille à osciller entre dalle lumineuse et fond noir. Une lampe d'appoint faible (ou le RGB d'ambiance) suffit à stabiliser ce balancement — et les décors néon prennent encore plus d'ampleur.",
        ],
      },
    ],
    takeaway:
      "LED derrière l'écran, luminosité adaptée à la pièce, flicker-free actif : le RGB reste un plaisir, pas une fatigue.",
  },
  {
    slug: "souris-capteur-dpi",
    title: "Souris gaming : décoder DPI, polling et capteurs sans jargon",
    seoTitle: "Souris gaming : DPI, polling, capteurs expliqués",
    category: "Guide d'achat",
    date: "24 septembre 2026",
    dateIso: "2026-09-24",
    readMinutes: 4,
    excerpt:
      "PAW3395, 26 000 DPI, polling 1000 Hz : ce qui compte vraiment pour votre visée, et ce qui relève du marketing.",
    keywords: [
      "souris gaming dpi",
      "capteur paw3395",
      "polling rate souris",
      "choisir souris e-sport",
      "sensibilité souris",
    ],
    cover: "/images/gaming/souris-gaming-sans-fil/01.jpg",
    coverAlt: "Souris gaming sans fil blanche posée sur un clavier",
    sections: [
      {
        paragraphs: [
          "La fiche technique d'une souris gaming empile les chiffres : 26 000 DPI, 650 IPS, polling 1000 Hz. Derrière le jargon, trois paramètres influencent réellement la visée — les comprendre évite d'acheter au mauvais critère.",
        ],
      },
      {
        heading: "Le capteur avant tout",
        paragraphs: [
          "Le PixArt PAW3395 est devenu la référence des souris e-sport : suivi précis sans accélération parasite, tolérance aux surfaces brillantes, consommation maîtrisée en sans fil. Un bon capteur à 12 000 DPI vaut mieux qu'un capteur médiocre à 26 000 : au-delà de 3 200 DPI réels, presque personne ne joue.",
        ],
      },
      {
        heading: "Le polling : régularité plutôt que gros chiffre",
        paragraphs: [
          "Le polling (fréquence d'envoi de la position) à 1000 Hz est le standard solide ; les 4000–8000 Hz réduisent la latence de quelques millisecondes, perceptibles surtout en compétition sur écran 240 Hz+. Pour 95 % des joueurs, un sans-fil 2,4 GHz bien conçu est indiscernable d'un filaire.",
        ],
      },
      {
        heading: "Poids et prise en main",
        paragraphs: [
          "Sous 70 g, la fatigue du poignet baisse nettement sur les longues sessions. Choisissez la forme selon votre prise : palm nécessite un dos haut, claw profite d'une bosse médiane, fingertip préfère les souris courtes. C'est le premier critère à considérer — nos fiches produit détaillent chaque forme.",
        ],
      },
    ],
    takeaway:
      "Un capteur PAW3395, un poids léger, une forme adaptée à votre prise : la visée suit, le marketing retombe.",
  },
];

export const articlesBySlug = Object.fromEntries(
  articles.map((a) => [a.slug, a])
) as Record<string, Article>;
