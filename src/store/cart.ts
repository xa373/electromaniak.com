"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { productsBySlug, type Product } from "@/data/products";

export interface CartLine {
  /** Clé unique : `${slug}::${variantName}` */
  key: string;
  slug: string;
  variantName: string;
  qty: number;
  addedAt: number;
}

export interface CartLineComputed extends CartLine {
  product: Product;
  unitPriceCents: number;
  lineTotalCents: number;
}

interface CartState {
  lines: CartLine[];
  add: (slug: string, variantName: string, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (slug, variantName, qty = 1) =>
        set((state) => {
          const key = `${slug}::${variantName}`;
          const existing = state.lines.find((l) => l.key === key);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.key === key ? { ...l, qty: Math.min(9, l.qty + qty) } : l
              ),
            };
          }
          return {
            lines: [
              ...state.lines,
              {
                key,
                slug,
                variantName,
                qty: Math.min(9, qty),
                addedAt: Date.now(),
              },
            ],
          };
        }),
      setQty: (key, qty) =>
        set((state) => ({
          lines: state.lines
            .map((l) => (l.key === key ? { ...l, qty: Math.max(0, Math.min(9, qty)) } : l))
            .filter((l) => l.qty > 0),
        })),
      remove: (key) =>
        set((state) => ({ lines: state.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
    }),
    { name: "electromaniak-cart" }
  )
);

/** Lignes enrichies : produit résolu + totaux (prix unitaire simple). */
export function computeLines(lines: CartLine[]): CartLineComputed[] {
  return lines.flatMap((l) => {
    const product = productsBySlug[l.slug];
    if (!product) return [];
    return [
      {
        ...l,
        product,
        unitPriceCents: product.priceCents,
        lineTotalCents: product.priceCents * l.qty,
      },
    ];
  });
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.qty, 0);
}

export function cartTotalCents(computed: CartLineComputed[]): number {
  return computed.reduce((sum, l) => sum + l.lineTotalCents, 0);
}
