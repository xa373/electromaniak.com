import { productsBySlug, type ProductCategory } from "@/data/products";

/**
 * Chèque Noël ElectroManiak — 200 CHF offerts pour l'achat d'un bureau
 * ou d'un cockpit gaming. Le chèque se récupère par e-mail : le client
 * laisse son adresse (section dédiée) ou le reçoit automatiquement à la
 * validation d'une commande éligible.
 */

export const XMAS_VOUCHER_CENTS = 20_000; // 200 CHF

/** Catégories éligibles au chèque Noël (bureaux + cockpits). */
const ELIGIBLE_CATEGORIES: readonly ProductCategory[] = ["cockpits", "bureaux"] as const;

/**
 * Le panier contient-il au moins un produit éligible (cockpit ou bureau) ?
 * Les slugs sont validés contre le catalogue — aucun slug inconnu ne
 * peut déclencher l'offre.
 */
export function cartHasVoucherEligibleItem(slugs: readonly string[]): boolean {
  return slugs.some((slug) => {
    const product = productsBySlug[slug];
    return Boolean(product && ELIGIBLE_CATEGORIES.includes(product.category));
  });
}
