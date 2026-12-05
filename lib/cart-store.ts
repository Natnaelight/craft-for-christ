// Browser-only cart storage. Lives OUTSIDE React so any component can use it.
import {
  cartReducer,
  parseStoredCart,
  type CartAction,
  type CartLine,
} from "./cart";

const STORAGE_KEY = "craft-for-christ-cart-v1";
const EMPTY: CartLine[] = []; // one shared empty array, so "no cart" is always the same value

let lines: CartLine[] = EMPTY;
let started = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function readSaved(): CartLine[] {
  try {
    return parseStoredCart(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return EMPTY; // storage blocked (some private modes)
  }
}

// Runs once, in the browser: load the saved cart and watch for changes made in other tabs
function start() {
  if (started) return;
  started = true;
  lines = readSaved();
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      lines = readSaved();
      emit();
    }
  });
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  start();
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot(): CartLine[] {
  return lines;
}

// What the server (and the very first browser render) sees: always an empty cart
export function getServerSnapshot(): CartLine[] {
  return EMPTY;
}

export function dispatchCart(action: CartAction) {
  start();
  const next = cartReducer(lines, action);
  if (next === lines) return; // nothing changed
  lines = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // storage full or blocked: the cart still works until the page is closed
  }
  emit();
}
