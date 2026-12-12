"use client";

import { useCart } from "./useCart";
import { useCartDrawer } from "./cart-drawer-context";

export default function CartButton() {
  const { itemCount } = useCart();
  const { openCart } = useCartDrawer();

  return (
    <button
      type="button"
      onClick={openCart}
      aria-haspopup="dialog"
      aria-label={
        itemCount > 0
          ? `Open cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`
          : "Open cart, empty"
      }
      className="relative rounded-md p-3 text-foreground transition-colors hover:text-primary"
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 8h12l1 12H5L6 8z" />
        <path d="M9 8a3 3 0 0 1 6 0" />
      </svg>
      {itemCount > 0 && (
        <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-medium text-primary-foreground">
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      )}
    </button>
  );
}
