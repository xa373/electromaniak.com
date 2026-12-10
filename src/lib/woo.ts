/**
 * Client WooCommerce REST (côté serveur UNIQUEMENT — ne jamais importer
 * depuis un composant client : les clés ne sortent jamais de l'API).
 *
 * Rôle : pousser chaque commande electromaniak.com vers le back-office
 * wp.electromaniak.com (WooCommerce) pour gestion, paiement Stripe et suivi.
 *
 * Configuration (variables d'environnement Hostinger) :
 *   WOOCOMMERCE_STORE_URL      https://wp.electromaniak.com
 *   WOOCOMMERCE_CONSUMER_KEY   ck_xxxxxxxx
 *   WOOCOMMERCE_CONSUMER_SECRET cs_xxxxxxxx
 *
 * Si les variables sont absentes ou l'API injoignable, la commande reste
 * enregistrée en base locale et le site continue de fonctionner normalement
 * (mode dégradé silencieux).
 */

import type { z } from "zod";

/* ————————————————— Types ————————————————— */

export interface WooItem {
  slug: string;
  name: string;
  variantName: string;
  qty: number;
  unitPriceCents: number;
}

export interface WooOrderInput {
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    zip: string;
    city: string;
    country: string;
    notes: string;
  };
  items: WooItem[];
  totalCents: number;
  paymentMethod: "rib" | "carte";
}

export interface WooResult {
  ok: boolean;
  wooOrderId?: number;
  error?: string;
}

/* ————————————————— Configuration ————————————————— */

const STORE_URL = (process.env.WOOCOMMERCE_STORE_URL ?? "").replace(/\/+$/, "");
const CONSUMER_KEY = process.env.WOOCOMMERCE_CONSUMER_KEY ?? "";
const CONSUMER_SECRET = process.env.WOOCOMMERCE_CONSUMER_SECRET ?? "";

export function wooConfigured(): boolean {
  return STORE_URL.length > 0 && CONSUMER_KEY.startsWith("ck_") && CONSUMER_SECRET.startsWith("cs_");
}

function authHeader(): string {
  const raw = `${CONSUMER_KEY}:${CONSUMER_SECRET}`;
  return `Basic ${Buffer.from(raw, "utf8").toString("base64")}`;
}

async function wooFetch(
  path: string,
  init: RequestInit = {},
  timeoutMs = 6000
): Promise<Response> {
  const url = `${STORE_URL}${path}`;
  return fetch(url, {
    ...init,
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
    signal: AbortSignal.timeout(timeoutMs),
    cache: "no-store",
  });
}

/* ————————————————— Helpers ————————————————— */

/** Codes pays ISO acceptés par WooCommerce ; sinon on omet le champ. */
const COUNTRY_ISO: Record<string, string> = {
  suisse: "CH",
  switzerland: "CH",
  france: "FR",
  belgique: "BE",
  belgium: "BE",
  luxembourg: "LU",
};

function isoCountry(raw: string): string | undefined {
  return COUNTRY_ISO[raw.trim().toLowerCase()];
}

function splitName(full: string): { first: string; last: string } {
  const trimmed = full.trim().replace(/\s+/g, " ");
  const idx = trimmed.indexOf(" ");
  if (idx < 1) return { first: trimmed, last: "" };
  return { first: trimmed.slice(0, idx), last: trimmed.slice(idx + 1) };
}

/** Cache en mémoire (par process) : SKU → product_id WooCommerce. */
const productIdCache = new Map<string, number | null>();

async function findProductIdBySku(sku: string): Promise<number | null> {
  const cached = productIdCache.get(sku);
  if (cached !== undefined) return cached;

  try {
    const res = await wooFetch(
      `/wp-json/wc/v3/products?sku=${encodeURIComponent(sku)}&per_page=1&status=publish`
    );
    if (!res.ok) throw new Error(`lookup sku ${res.status}`);
    const list = (await res.json()) as Array<{ id?: number }>;
    const id = Array.isArray(list) && typeof list[0]?.id === "number" ? list[0].id : null;
    productIdCache.set(sku, id);
    return id;
  } catch {
    return null; // non bloquant : ligne personnalisée à la place
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/* ————————————————— Synchronisation ————————————————— */

/**
 * Pousse une commande vers WooCommerce. Best-effort : n'échoue jamais
 * brutalement, renvoie toujours un WooResult exploitable.
 * Budget global ~8 s (le client ne doit pas attendre plus).
 */
export async function pushOrderToWooCommerce(order: WooOrderInput): Promise<WooResult> {
  if (!wooConfigured()) {
    return { ok: false, error: "woocommerce-non-configuré" };
  }

  // Filet de sécurité : la synchro ne doit JAMAIS faire échouer la prise
  // de commande, quelle que soit l'exception.
  try {
    const budget = sleep(8000).then(() => ({ ok: false, error: "timeout" }) as WooResult);
    const work = pushOrder(order);
    return await Promise.race([work, budget]);
  } catch (error) {
    console.error("[woo] sync exception inattendue:", error);
    return { ok: false, error: "woo-erreur" };
  }
}

async function pushOrder(order: WooOrderInput): Promise<WooResult> {
  try {
    const { first, last } = splitName(order.customer.name);
    const country = isoCountry(order.customer.country);

    const billing: Record<string, string> = {
      first_name: first,
      last_name: last,
      email: order.customer.email,
      phone: order.customer.phone,
      address_1: order.customer.address,
      city: order.customer.city,
      postcode: order.customer.zip,
    };
    if (country) billing.country = country;

    // Résolution des produits (parallèle, SKU = slug du catalogue)
    const resolved = await Promise.all(
      order.items.map(async (item) => {
        const productId = await findProductIdBySku(item.slug);
        if (productId !== null) {
          return {
            product_id: productId,
            quantity: item.qty,
            price: Number((item.unitPriceCents / 100).toFixed(2)),
          };
        }
        // Produit absent du catalogue Woo : ligne personnalisée
        return {
          name: `${item.name} — ${item.variantName}`,
          quantity: item.qty,
          price: Number((item.unitPriceCents / 100).toFixed(2)),
        };
      })
    );

    const payload = {
      status: "pending",
      currency: "CHF",
      set_paid: false,
      created_via: "electromaniak.com",
      billing,
      shipping: billing,
      customer_note: order.customer.notes || "",
      line_items: resolved,
      meta_data: [
        { key: "em_order_number", value: order.orderNumber },
        {
          key: "em_payment_method",
          value: order.paymentMethod === "carte" ? "Carte bancaire (Stripe)" : "Virement bancaire (RIB)",
        },
        { key: "em_source", value: "electromaniak.com" },
        { key: "em_total_chf", value: (order.totalCents / 100).toFixed(2) },
      ],
    };

    const res = await wooFetch("/wp-json/wc/v3/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("[woo] création commande refusée:", res.status, detail.slice(0, 300));
      return { ok: false, error: `woo-${res.status}` };
    }

    const created = (await res.json()) as { id?: number };
    return { ok: true, wooOrderId: created.id };
  } catch (error) {
    console.error("[woo] sync échouée:", error);
    return { ok: false, error: "woo-erreur" };
  }
}

/* ————————————————— Vérification santé (debug) ————————————————— */

/** Teste la connexion API (GET /wp-json/wc/v3/system_status ou products). */
export async function wooPing(): Promise<boolean> {
  if (!wooConfigured()) return false;
  try {
    const res = await wooFetch("/wp-json/wc/v3/products?per_page=1", {}, 5000);
    return res.ok;
  } catch {
    return false;
  }
}
