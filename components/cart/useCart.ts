import { useSyncExternalStore } from "react";
import { countItems } from "@/lib/cart";
import {
  dispatchCart,
  getServerSnapshot,
  getSnapshot,
  subscribe,
} from "@/lib/cart-store";

const add = (variantId: string, quantity = 1) =>
  dispatchCart({ type: "add", variantId, quantity });
const setQuantity = (variantId: string, quantity: number) =>
  dispatchCart({ type: "setQuantity", variantId, quantity });
const remove = (variantId: string) =>
  dispatchCart({ type: "remove", variantId });
const clear = () => dispatchCart({ type: "clear" });

export function useCart() {
  const lines = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return {
    lines,
    itemCount: countItems(lines),
    add,
    setQuantity,
    remove,
    clear,
  };
}
