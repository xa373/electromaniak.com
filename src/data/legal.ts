/**
 * Documents légaux — CGV, Mentions légales, Politique de confidentialité.
 * Rédigés pour une boutique en ligne en DROP SHIPPING :
 *   — uniquement des informations réelles (pas d'adresse ni de société inventée),
 *   — le fournisseur partenaire expédie directement, ElectroManiak reste
 *     l'interlocuteur unique du client.
 * Rendus dans un Dialog (composant LegalLinks) — modifiable sans toucher
 * aux composants.
 */

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalDoc {
  key: "cgv" | "mentions" | "confidentialite";
  label: string;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

export const legalDocs: LegalDoc[] = [
  {
    key: "cgv",
    label: "CGV",
    title: "Conditions générales de vente",
    updated: "Novembre 2026",
    intro:
      "Les présentes conditions régissent les commandes passées sur electromaniak.com auprès d'ElectroManiak Gaming. En validant une commande, le client reconnaît les avoir lues et acceptées.",
    sections: [
      {
        heading: "1. Boutique et zone de livraison",
        paragraphs: [
          "ElectroManiak Gaming est une boutique en ligne spécialisée dans les accessoires et meubles gaming : cockpits, bureaux à PC intégré, meubles gaming, écrans et périphériques. Les livraisons sont assurées en Suisse, en France, en Belgique et au Luxembourg. Pour toute autre destination, contactez-nous par WhatsApp avant de commander.",
        ],
      },
      {
        heading: "2. Produits, photos et disponibilité",
        paragraphs: [
          "Les produits sont décrits et photographiés avec le plus grand soin ; les visuels sont fournis à titre d'illustration et les photos réelles du produit sont utilisées en priorité. La disponibilité est confirmée lors de la validation de la commande : en cas d'indisponibilité après confirmation, le client est informé sous 24 heures et peut annuler sans frais.",
        ],
      },
      {
        heading: "3. Prix",
        paragraphs: [
          "Les prix sont affichés en francs suisses (CHF), toutes taxes comprises. La livraison est offerte dès 500 CHF d'achat. Pour les livraisons hors de Suisse, la TVA locale et les éventuels frais de dédouanement sont perçus selon les règles du pays de livraison et restent à la charge du destinataire : aucun frais caché n'est ajouté par ElectroManiak.",
        ],
      },
      {
        heading: "4. Commande et paiement",
        paragraphs: [
          "La commande s'effectue via le panier du site puis le formulaire de commande (nom, adresse de livraison, e-mail, téléphone). Aucun paiement n'est prélevé en ligne au moment de la commande. Après réception du formulaire, ElectroManiak confirme la commande par e-mail ou WhatsApp sous 24 heures, vérifie la compatibilité et les finitions, puis organise l'expédition ; le règlement se fait après confirmation, selon la modalité convenue avec le client. La commande est traitée à réception du règlement.",
        ],
      },
      {
        heading: "5. Livraison",
        paragraphs: [
          "Les produits sont expédiés directement par nos fournisseurs partenaires vers l'adresse de livraison indiquée : la livraison est effectuée à la porte du client. Le délai de livraison est de 1 à 2 semaines. Le suivi d'expédition est transmis au client par e-mail ou WhatsApp. En cas de retard constaté, le client est informé et peut annuler sa commande contre remboursement intégral si le produit n'a pas encore été expédié.",
        ],
      },
      {
        heading: "6. Droit de rétractation et retours",
        paragraphs: [
          "Le client dispose de 30 jours à compter de la réception pour changer d'avis. Le retour se fait après contact préalable par WhatsApp ou par e-mail : nous transmettons les instructions de retour du fournisseur partenaire et suivons le dossier jusqu'au remboursement. Les produits doivent être retournés dans leur emballage d'origine, complets et en bon état. Le remboursement intervient après réception et contrôle du produit par le fournisseur.",
        ],
      },
      {
        heading: "7. Garantie",
        paragraphs: [
          "Les produits sont couverts par la garantie de leurs fabricants (garantie fournisseur, de 12 à 24 mois selon le produit). En cas de panne, de défaut ou de pièce manquante, le client contacte ElectroManiak qui ouvre le dossier auprès du fournisseur, organise l'échange ou la réparation et informe le client jusqu'à la résolution complète. Le client n'a qu'un seul interlocuteur : ElectroManiak.",
        ],
      },
      {
        heading: "8. Responsabilité",
        paragraphs: [
          "ElectroManiak sélectionne ses fournisseurs et contrôle chaque référence, mais ne fabrique pas les produits : la responsabilité contractuelle du fabricant s'applique aux défauts du produit lui-même, ElectroManiak assurant l'intermédiation complète du dossier. La responsabilité d'ElectroManiak ne peut être engagée pour un usage non conforme, une installation défectueuse réalisée par le client ou une utilisation incompatible avec les spécifications du fabricant.",
        ],
      },
      {
        heading: "9. Réclamations et litiges",
        paragraphs: [
          "Toute réclamation se fait d'abord par WhatsApp ou par e-mail : nous cherchons systématiquement une solution amiable (remplacement de pièce, échange, retour ou remboursement selon le cas). À défaut d'accord amiable, les présentes CGV sont soumises au droit suisse, sous réserve des règles impératives de protection du consommateur du pays de livraison du client.",
        ],
      },
      {
        heading: "10. Contact",
        paragraphs: [
          "ElectroManiak Gaming — electromaniak.com. E-mail : pro@electromaniak.com. WhatsApp : +41 75 341 43 20 (support 7j/7).",
        ],
      },
    ],
  },
  {
    key: "mentions",
    label: "Mentions légales",
    title: "Mentions légales",
    updated: "Novembre 2026",
    intro:
      "Informations relatives à l'éditeur et au fonctionnement du site electromaniak.com.",
    sections: [
      {
        heading: "Éditeur du site",
        paragraphs: [
          "Le site electromaniak.com est édité et exploité par ElectroManiak Gaming, boutique en ligne d'accessoires et de meubles gaming.",
          "Contact de l'éditeur : e-mail pro@electromaniak.com — WhatsApp +41 75 341 43 20 (support 7j/7).",
          "Directeur de publication : l'exploitant du site electromaniak.com.",
        ],
      },
      {
        heading: "Modèle commercial — drop shipping",
        paragraphs: [
          "ElectroManiak Gaming exerce son activité de vente en ligne selon le modèle du drop shipping : les commandes sont transmises à des fournisseurs partenaires, qui expédient les produits directement à l'adresse de livraison indiquée par le client. Ce fonctionnement, précisé dans nos CGV, permet de proposer des équipements haut de gamme au meilleur prix.",
          "ElectroManiak Gaming reste l'interlocuteur unique du client pour toute la relation commerciale : commande, suivi de livraison, retours et garantie fournisseur.",
        ],
      },
      {
        heading: "Hébergement",
        paragraphs: [
          "Le site est hébergé par Hostinger (www.hostinger.com). Les échanges entre votre navigateur et le site sont chiffrés (HTTPS/TLS). Pour toute question relative à l'hébergement, contactez-nous à pro@electromaniak.com.",
        ],
      },
      {
        heading: "Propriété intellectuelle",
        paragraphs: [
          "L'ensemble du site (textes, structure, mise en page, logo) est la propriété d'ElectroManiak Gaming et ne peut être reproduit sans autorisation écrite. Les marques et dénominations des produits présentés appartiennent à leurs fabricants respectifs.",
        ],
      },
      {
        heading: "Photographies et illustrations",
        paragraphs: [
          "Les visuels produits sont utilisés pour illustrer les articles proposés à la vente ; les photos réelles des produits sont utilisées en priorité. Les différences mineures entre la photo et le produit livré (nuance de finition, version d'accessoire) sont possibles selon la fournisseur ; en cas de doute, demandez les photos réelles du lot en stock par WhatsApp avant de commander.",
        ],
      },
    ],
  },
  {
    key: "confidentialite",
    label: "Politique de confidentialité",
    title: "Politique de confidentialité",
    updated: "Novembre 2026",
    intro:
      "Cette politique décrit les données personnelles collectées sur electromaniak.com, leurs finalités et vos droits. Nous collectons le strict nécessaire pour traiter vos commandes.",
    sections: [
      {
        heading: "1. Responsable du traitement",
        paragraphs: [
          "ElectroManiak Gaming, exploitant du site electromaniak.com. Contact pour toute question relative aux données : pro@electromaniak.com ou WhatsApp +41 75 341 43 20.",
        ],
      },
      {
        heading: "2. Données collectées",
        paragraphs: [
          "Formulaire de commande : nom, e-mail, téléphone, adresse complète de livraison et message éventuel — uniquement ce qui est nécessaire à la livraison de votre commande.",
          "Échanges commerciaux : messages envoyés par WhatsApp ou par e-mail (conseil d'achat, suivi, SAV).",
          "Données techniques minimales : celles générées par l'utilisation normale du site (type de navigateur, pages consultées), à des fins de sécurité et de bon fonctionnement.",
        ],
      },
      {
        heading: "3. Finalités",
        paragraphs: [
          "Vos données servent exclusivement à : traiter et expédier vos commandes ; vous informer du suivi de livraison ; répondre à vos demandes (conseil, compatibilité, SAV, garantie) ; respecter nos obligations comptables et légales. Aucune utilisation publicitaire n'en est faite.",
        ],
      },
      {
        heading: "4. Transmission des données",
        paragraphs: [
          "Pour assurer la livraison directe depuis nos entrepôts partenaires (modèle du drop shipping), les informations strictement nécessaires à l'expédition (nom, adresse de livraison, téléphone si le transporteur l'exige) sont transmises au fournisseur partenaire et au transporteur en charge de votre colis. Vos données ne sont ni vendues ni louées à des tiers à d'autres fins.",
        ],
      },
      {
        heading: "5. Cookies et stockage local",
        paragraphs: [
          "Le site utilise le stockage local de votre navigateur (localStorage) pour des fonctions pratiques : contenu du panier, langue d'interface et affichage de la promotion en cours (compte à rebours). Ces données restent sur votre appareil, ne sont jamais transmises à des tiers et peuvent être supprimées à tout moment en vidant le cache de votre navigateur. Aucun cookie publicitaire ni traceur de réseau social publicitaire n'est intégré au site.",
        ],
      },
      {
        heading: "6. Durée de conservation",
        paragraphs: [
          "Les données de commande sont conservées le temps nécessaire à leur traitement, au suivi de la garantie fournisseur et aux obligations comptables applicables. Sur simple demande, les données hors obligations légales sont supprimées.",
        ],
      },
      {
        heading: "7. Vos droits",
        paragraphs: [
          "Vous disposez d'un droit d'accès, de rectification et de suppression de vos données personnelles, ainsi que d'un droit de opposition pour motif légitime. Pour l'exercer : pro@electromaniak.com ou WhatsApp +41 75 341 43 20. Nous répondons sous 30 jours au plus tard.",
        ],
      },
      {
        heading: "8. Sécurité",
        paragraphs: [
          "Le site est servi en HTTPS/TLS. Les accès aux données de commande sont limités aux personnes en charge du traitement des commandes et du support client.",
        ],
      },
    ],
  },
];

export const legalDocByKey = Object.fromEntries(
  legalDocs.map((d) => [d.key, d])
) as Record<LegalDoc["key"], LegalDoc>;
