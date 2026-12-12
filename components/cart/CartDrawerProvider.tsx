"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import { CartDrawerContext } from "./cart-drawer-context";
import CartDrawer from "./CartDrawer";

export default function CartDrawerProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const openCart = useCallback(() => setOpen(true), []);
  const closeCart = useCallback(() => setOpen(false), []);
  const value = useMemo(
    () => ({ open, openCart, closeCart }),
    [open, openCart, closeCart],
  );

  return (
    <CartDrawerContext.Provider value={value}>
      {children}
      <CartDrawer />
    </CartDrawerContext.Provider>
  );
}
