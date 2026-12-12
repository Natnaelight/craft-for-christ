"use client";

import { createContext, useContext } from "react";

export type CartDrawerState = {
  open: boolean;
  openCart: () => void;
  closeCart: () => void;
};

export const CartDrawerContext = createContext<CartDrawerState | null>(null);

export function useCartDrawer(): CartDrawerState {
  const value = useContext(CartDrawerContext);
  if (!value)
    throw new Error("useCartDrawer must be used inside <CartDrawerProvider>");
  return value;
}
