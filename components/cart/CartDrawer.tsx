"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getCartView } from "@/app/cart/actions";
import { getSnapshot } from "@/lib/cart-store";
import type { CartIssue, PricedLine } from "@/lib/cart-view";
import { formatETB } from "@/lib/money";
import CartLineRow from "./CartLineRow";
import { useCartDrawer } from "./cart-drawer-context";
import { useCart } from "./useCart";

function issueMessage(issue: CartIssue): string {
  switch (issue.kind) {
    case "removed":
      return "An item that is no longer available was removed from your cart.";
    case "sold_out":
      return `${issue.name} sold out and was removed from your cart.`;
    case "reduced":
      return `Only ${issue.to} of ${issue.name} ${issue.to === 1 ? "is" : "are"} available, so we changed the quantity.`;
  }
}

function SkeletonRow() {
  return (
    <li className="flex animate-pulse gap-4 py-5" aria-hidden="true">
      <div className="h-28 w-24 rounded-xl bg-border/40" />
      <div className="flex-1 space-y-3">
        <div className="h-4 w-3/4 rounded bg-border/40" />
        <div className="h-3 w-1/3 rounded bg-border/40" />
        <div className="h-9 w-28 rounded-full bg-border/40" />
      </div>
    </li>
  );
}

export default function CartDrawer() {
  const { open, closeCart } = useCartDrawer();
  const { lines, itemCount, setQuantity, remove } = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [details, setDetails] = useState<Map<string, PricedLine>>(
    () => new Map(),
  );
  const [notices, setNotices] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Changes only when items are added or removed, not when a quantity changes
  const idsKey = lines.map((l) => l.variantId).join(",");

  // 1. Keep the <dialog> element in step with our open/closed state
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // 2. When the drawer opens (or items are added/removed), ask the server what is really true
  useEffect(() => {
    if (!open) return;
    const current = getSnapshot();
    if (current.length === 0) return;

    let cancelled = false; // set when this request becomes outdated
    getCartView(current)
      .then((result) => {
        if (cancelled) return;
        if (!result.ok) {
          setFailed(true);
          return;
        }
        setFailed(false);
        setDetails(
          new Map(
            result.view.lines.map((l): [string, PricedLine] => [
              l.variantId,
              l,
            ]),
          ),
        );

        if (result.view.issues.length > 0) {
          setNotices((previous) => [
            ...previous,
            ...result.view.issues.map(issueMessage),
          ]);
          // Make the saved cart match what the server says is real
          for (const issue of result.view.issues) {
            if (issue.kind === "reduced") {
              const local = getSnapshot().find(
                (l) => l.variantId === issue.variantId,
              );
              if (local && local.quantity > issue.to)
                setQuantity(issue.variantId, issue.to);
            } else {
              remove(issue.variantId);
            }
          }
        }
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [open, idsKey, attempt, remove, setQuantity]);

  function close() {
    setNotices([]);
    closeCart();
  }

  const loading =
    lines.length > 0 && !failed && lines.some((l) => !details.has(l.variantId));

  let subtotal = 0;
  for (const line of lines) {
    const detail = details.get(line.variantId);
    if (detail) subtotal += detail.unitPrice * line.quantity;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-title"
      onClose={close}
      onClick={(event) => {
        // A click on the dimmed area outside the panel lands on the dialog itself
        if (event.target === event.currentTarget) close();
      }}
      className="my-0 ml-auto mr-0 h-dvh max-h-dvh w-full max-w-md border-0 bg-transparent p-0 text-foreground backdrop:bg-foreground/40 motion-safe:open:animate-slide-in"
    >
      <div className="flex h-full flex-col bg-background shadow-2xl">
        <header className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 id="cart-title" className="font-heading text-2xl text-primary">
            Your cart
            {itemCount > 0 && (
              <span className="ml-2 text-base text-muted">({itemCount})</span>
            )}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close cart"
            className="rounded-md p-3 text-foreground transition-colors hover:text-primary"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5">
          {notices.length > 0 && (
            <div
              role="status"
              className="mt-4 space-y-1 rounded-xl border border-accent bg-surface px-4 py-3 text-sm text-foreground"
            >
              {notices.map((message) => (
                <p key={message}>{message}</p>
              ))}
            </div>
          )}

          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <p className="font-heading text-2xl text-primary">
                Your cart is empty
              </p>
              <p className="mt-2 text-sm text-muted">
                Find something you love and add it here.
              </p>
              <button
                type="button"
                onClick={close}
                className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full border border-primary px-6 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                Continue shopping
              </button>
            </div>
          ) : failed ? (
            <div role="alert" className="py-16 text-center">
              <p className="font-heading text-xl text-primary">
                We could not load your cart
              </p>
              <p className="mt-2 text-sm text-muted">
                Check your connection and try again.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFailed(false);
                  setAttempt((n) => n + 1);
                }}
                className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground"
              >
                Try again
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {lines.map((line) => {
                const detail = details.get(line.variantId);
                return detail ? (
                  <CartLineRow
                    key={line.variantId}
                    item={detail}
                    quantity={line.quantity}
                    onQuantity={(q) => setQuantity(line.variantId, q)}
                    onRemove={() => remove(line.variantId)}
                    onNavigate={close}
                  />
                ) : (
                  <SkeletonRow key={line.variantId} />
                );
              })}
            </ul>
          )}
        </div>

        {lines.length > 0 && !failed && (
          <footer className="border-t border-border bg-surface px-5 py-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted">Subtotal</p>
              <p className="text-lg font-medium text-foreground">
                {loading ? "..." : formatETB(subtotal)}
              </p>
            </div>
            <p className="mt-1 text-xs text-muted">
              Delivery is calculated at checkout.
            </p>
            <Link
              href="/checkout"
              onClick={close}
              aria-disabled={loading}
              className={`mt-4 flex min-h-12 w-full items-center justify-center rounded-full bg-primary px-6 text-sm font-medium tracking-wide text-primary-foreground transition-colors hover:bg-primary/90 ${
                loading ? "pointer-events-none opacity-50" : ""
              }`}
            >
              Checkout
            </Link>
          </footer>
        )}
      </div>
    </dialog>
  );
}
