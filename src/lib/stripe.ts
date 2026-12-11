/**
 * Stripe Checkout — côté serveur UNIQUEMENT (la clé secrète ne quitte
 * jamais l'API : jamais dans un composant client, jamais dans le bundle
 * frontend, jamais dans les logs, jamais dans /api/health).
 *
 * Configuration (variable d'environnement Hostinger) :
 *   STRIPE_SECRET_KEY=sk_live_…   (ou sk_test_… pour le mode test)
 *
 * ⚠️ Règle critique : la clé est lue EXCLUSIVEMENT au moment de la
 * requête, en scope de fonction, via process.env.STRIPE_SECRET_KEY.
 * AUCUNE lecture au niveau du module : une constante évaluée à
 * l'import est figée au build (standalone) — c'est ce qui rendait la
 * clé « absente » sur Hostinger alors qu'elle était définie dans
 * hPanel. Sans NEXT_PUBLIC_ (jamais côté client), jamais mise en
 * cache au chargement du module.
 *
 * Flux :
 *   1. POST /api/orders enregistre la commande (SQLite + WooCommerce)
 *   2. si « carte » et clé configurée → création d'une session Checkout
 *      → le client est redirigé vers la page de paiement hébergée Stripe
 *   3. retour sur electromaniak.com/?order=…&session_id=… → GET
 *      /api/orders/verify vérifie le paiement et passe la commande en
 *      statut « payée ».
 *
 * Diagnostic : GET /api/stripe/diagnostic indique UNIQUEMENT si la clé
 * est présente (true/false) + le mode test/live. La valeur de la clé
 * n'est jamais renvoyée, jamais loggée.
 *
 * Si la clé est vide, une erreur serveur explicite est renvoyée et la
 * commande reste valable : le marchand encaisse ensuite via le lien de
 * paiement WooCommerce (mode dégradé, jamais de fausse promesse).
 */

import Stripe from "stripe";
import { productsBySlug } from "@/data/products";

/**
 * Lecture de la clé UNIQUEMENT au moment de l'appel (request-time).
 * Toujours une lecture fraîche de process.env — jamais de constante
 * de module, jamais de valeur par défaut autres que vide.
 */
function readSecretKey(): string {
  return process.env.STRIPE_SECRET_KEY ?? "";
}

/** URL de base pour les redirections Stripe (prod = https://electromaniak.com). */
const BASE_URL =
  (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "") || "http://localhost:3000";

/**
 * Client Stripe construit à la volée. Le cache ne conserve que
 * l'INSTANCE Stripe (objet SDK) et la longueur/empreinte de la clé —
 * jamais la clé elle-même en lisible — et se reconstruit si la
 * variable d'environnement change (redéploiement, rotation de clé).
 */
let cachedClient: Stripe | null = null;
let cachedKeyFingerprint = "";

function fingerprint(key: string): string {
  // Empreinte non réversible (longueur + 2 dérivés courts) —
  // impossible de reconstruire la clé, suffit à détecter un changement.
  let h = 0;
  for (let i = 0; i < key.length; i++) {
    h = (h * 31 + key.charCodeAt(i)) | 0;
  }
  return `${key.length}:${h.toString(36)}`;
}

function stripeClient(): Stripe | null {
  const key = readSecretKey(); // ← lu à CHAQUE requête
  if (!key.startsWith("sk_")) return null;

  const fp = fingerprint(key);
  if (cachedClient && cachedKeyFingerprint === fp) return cachedClient;

  try {
    // Sans apiVersion explicite : le SDK utilise sa version épinglée
    // — stable au redéploiement.
    cachedClient = new Stripe(key, { typescript: true });
    cachedKeyFingerprint = fp;
    return cachedClient;
  } catch (error) {
    // Ne doit JAMAIS casser la prise de commande : dégradé + diagnostic.
    // On ne logue JAMAIS la clé — uniquement le fait que l'init a échoué.
    console.error("[stripe] client non initialisé");
    return null;
  }
}

/**
 * Présence de la clé — vérifiée UNIQUEMENT via Boolean(process.env.…)
 * au moment de la requête. Aucun appel au chargement du module.
 */
export function stripeConfigured(): boolean {
  return Boolean(readSecretKey());
}

/** « test » | « live » si configurée, sinon null — jamais la clé elle-même. */
export function stripeMode(): "test" | "live" | null {
  const key = readSecretKey();
  if (!key) return null;
  return key.startsWith("sk_live_") ? "live" : "test";
}

/**
 * Erreur serveur explicite — renvoyée UNIQUEMENT quand la variable est
 * vide. Ne mentionne que le NOM de la variable, jamais une valeur.
 */
export function stripeNotConfiguredDetail(): string {
  return "STRIPE_SECRET_KEY absente sur le serveur — ajoutez la variable dans hPanel puis redéployez.";
}

/**
 * Traduit une erreur Stripe en message compréhensible par le marchand.
 * Ne divulgue rien de sensible — uniquement la cause du blocage.
 */
function explainStripeError(error: unknown): string {
  if (error instanceof Stripe.errors.StripeError) {
    switch (error.type) {
      case "StripeAuthenticationError":
        return "Clé API Stripe refusée (clé invalide, révoquée ou mauvais mode test/live).";
      case "StripePermissionError":
        return "La clé Stripe n'a pas les permissions nécessaires sur ce compte.";
      case "StripeInvalidRequestError":
        return error.message || "Requête Stripe invalide.";
      case "StripeConnectionError":
        return "Impossible de joindre Stripe (réseau).";
      case "StripeRateLimitError":
        return "Trop de requêtes vers Stripe — réessayez dans quelques secondes.";
      default:
        return error.message || "Erreur Stripe inconnue.";
    }
  }
  if (error instanceof Error) return error.message;
  return "Erreur inconnue.";
}

export interface CheckoutLine {
  slug: string;
  name: string;
  variantName: string;
  qty: number;
}

export interface CheckoutInput {
  orderNumber: string;
  email: string;
  lines: CheckoutLine[];
}

export interface CheckoutResult {
  url: string | null;
  /** Code court pour le frontend (« stripe-non-configure », « stripe-erreur »…). */
  error?: string;
  /** Cause lisible en français — affichée sur /api/health, jamais de secret. */
  detail?: string;
}

/**
 * Crée la session Checkout à partir du catalogue réel (prix serveur,
 * jamais ceux du client). Renvoie l'URL de paiement ou la cause d'échec.
 */
export async function createCheckoutSession(input: CheckoutInput): Promise<CheckoutResult> {
  // Lecture request-time : si la variable est vide → erreur explicite.
  if (!readSecretKey()) {
    return {
      url: null,
      error: "stripe-non-configure",
      detail: stripeNotConfiguredDetail(),
    };
  }

  const stripe = stripeClient();
  if (!stripe) {
    return {
      url: null,
      error: "stripe-non-configure",
      detail: "Client Stripe indisponible — vérifiez STRIPE_SECRET_KEY.",
    };
  }

  try {
    const line_items = input.lines.map((line) => {
      const product = productsBySlug[line.slug];
      if (!product) {
        throw new Error(`produit-inconnu:${line.slug}`);
      }
      const image = product.images[0] ?? product.variants.find((v) => v.image)?.image;
      return {
        quantity: line.qty,
        price_data: {
          currency: "chf",
          unit_amount: product.priceCents, // prix du catalogue, recalculé côté serveur
          product_data: {
            name: `${product.name} — ${line.variantName}`,
            ...(image ? { images: [`${BASE_URL}${image}`] } : {}),
          },
        },
      };
    });

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: "fr",
      customer_email: input.email || undefined,
      line_items,
      payment_method_types: ["card"],
      metadata: { order_number: input.orderNumber },
      success_url: `${BASE_URL}/?order=${encodeURIComponent(input.orderNumber)}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${BASE_URL}/?paiement=annule`,
    });

    return { url: session.url ?? null };
  } catch (error) {
    const detail = explainStripeError(error);
    console.error(`[stripe] session ${input.orderNumber} échouée:`, detail);
    return { url: null, error: "stripe-erreur", detail };
  }
}

export interface SessionCheck {
  paid: boolean;
  orderNumber?: string;
  /** Statut brut Stripe : paid / unpaid / processing (transmis au frontend). */
  paymentStatus?: string;
}

/**
 * Vérifie une session de paiement et confirme si elle est réellement payée.
 */
export async function isSessionPaid(sessionId: string): Promise<SessionCheck> {
  const stripe = stripeClient();
  if (!stripe) return { paid: false };

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return {
      paid: session.payment_status === "paid",
      paymentStatus: session.payment_status,
      orderNumber: (session.metadata?.order_number as string | undefined) ?? undefined,
    };
  } catch (error) {
    console.error("[stripe] vérification session échouée:", explainStripeError(error));
    return { paid: false };
  }
}

export interface StripeDiagnosis {
  configured: boolean;
  mode: "test" | "live" | null;
  /** Résultat d'un appel réel vers l'API Stripe (balance.retrieve). */
  apiCheck: "ok" | "échec" | "non-testé";
  apiDetail: string;
}

/**
 * Diagnostic complet pour /api/health : clé présente ? quel mode ?
 * l'API répond-elle réellement ? (Appel léger, aucune donnée sensible,
 * JAMAIS la valeur de la clé.)
 */
export async function stripeDiagnose(): Promise<StripeDiagnosis> {
  // Lectures request-time uniquement.
  const configured = Boolean(readSecretKey());
  const mode = stripeMode();
  if (!configured) {
    return {
      configured: false,
      mode: null,
      apiCheck: "non-testé",
      apiDetail: "STRIPE_SECRET_KEY absente — le paiement carte utilise le mode dégradé (lien de paiement WooCommerce).",
    };
  }

  const stripe = stripeClient();
  if (!stripe) {
    return { configured, mode, apiCheck: "échec", apiDetail: "Client Stripe indisponible." };
  }

  try {
    await stripe.balance.retrieve();
    return {
      configured: true,
      mode,
      apiCheck: "ok",
      apiDetail: `Clé ${mode === "live" ? "LIVE" : "TEST"} acceptée par l'API Stripe.`,
    };
  } catch (error) {
    return { configured: true, mode, apiCheck: "échec", apiDetail: explainStripeError(error) };
  }
}
