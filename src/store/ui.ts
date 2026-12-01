"use client";

import { create } from "zustand";

/**
 * État UI global : fiche produit (Dialog), panier (Sheet), checkout (Dialog),
 * recherche (Dialog).
 */
interface UiState {
  productSlug: string | null;
  cartOpen: boolean;
  checkoutOpen: boolean;
  searchOpen: boolean;
  openProduct: (slug: string | null) => void;
  setCartOpen: (open: boolean) => void;
  setCheckoutOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
}

export const useUi = create<UiState>()((set) => ({
  productSlug: null,
  cartOpen: false,
  checkoutOpen: false,
  searchOpen: false,
  openProduct: (slug) => set({ productSlug: slug }),
  setCartOpen: (open) => set({ cartOpen: open }),
  setCheckoutOpen: (open) => set({ checkoutOpen: open }),
  setSearchOpen: (open) => set({ searchOpen: open }),
}));
