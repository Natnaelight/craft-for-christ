"use client";

import { useEffect, useRef, useState } from "react";
import CloudImage from "@/components/CloudImage";
import GarmentIcon from "@/components/GarmentIcon";
import Eyebrow from "@/components/ui/Eyebrow";
import { useCart } from "@/components/cart/useCart";
import {
  AUDIENCE_LABELS,
  LOW_STOCK_THRESHOLD,
  imagesForColor,
} from "@/lib/catalog";
import { MAX_LINE_QUANTITY } from "@/lib/cart";
import { formatETB } from "@/lib/money";
import type { ProductDetail } from "@/lib/products";
import { useCartDrawer } from "@/components/cart/cart-drawer-context";

export default function ProductPurchase({
  product,
}: {
  product: ProductDetail;
}) {
  const { variants, sizes, colors } = product;
  const cart = useCart();
  const { openCart } = useCartDrawer();
  // Start on the first color that has something in stock
  const startColor =
    colors.find((c) =>
      variants.some((v) => v.color === c.name && v.available > 0),
    ) ?? colors[0];

  // What the customer has chosen on this page
  const [colorName, setColorName] = useState(startColor?.name ?? "");
  const [size, setSize] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [added, setAdded] = useState(false); // true for 2 seconds after adding

  // Is the main "Add to cart" button on screen? If not, phones get a sticky bar.
  const buyButtonRef = useRef<HTMLButtonElement>(null);
  const [buyButtonVisible, setBuyButtonVisible] = useState(true);

  useEffect(() => {
    const el = buyButtonRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) =>
      setBuyButtonVisible(entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Turn "Added to cart" back into "Add to cart" after 2 seconds
  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 2000);
    return () => clearTimeout(timer);
  }, [added]);

  // Everything below is calculated from the values above
  const color = colors.find((c) => c.name === colorName);
  const variantFor = (s: string) =>
    variants.find((v) => v.color === colorName && v.size === s);
  const selected = size ? variantFor(size) : undefined;

  const gallery = imagesForColor(product.images, colorName);
  const mainImage = gallery[Math.min(activeIndex, gallery.length - 1)];

  const price = selected?.price ?? product.fromPrice;
  const showFrom = !selected && product.hasPriceRange;

  // Stock and cart limits for the chosen size
  const canBuy = Boolean(selected && selected.available > 0);
  const inCart = selected
    ? (cart.lines.find((l) => l.variantId === selected.id)?.quantity ?? 0)
    : 0;
  const limit = selected ? Math.min(MAX_LINE_QUANTITY, selected.available) : 0;
  const atLimit = canBuy && inCart >= limit;
  const canAdd = canBuy && !atLimit;

  function addToCart() {
    if (!selected || !canAdd) return;
    cart.add(selected.id, 1);
    setAdded(true);
    openCart();
  }

  function scrollToSizes() {
    document
      .getElementById("size-picker")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function chooseColor(name: string) {
    setColorName(name);
    setActiveIndex(0); // show the first photo of the new color
    // Keep the chosen size only if it is still in stock in the new color
    const stillAvailable =
      size !== null &&
      variants.some(
        (v) => v.color === name && v.size === size && v.available > 0,
      );
    if (!stillAvailable) setSize(null);
  }

  let stockText = "Select a size";
  let stockClass = "text-muted";
  if (selected) {
    if (selected.available === 0) {
      stockText = "Sold out in this size";
    } else if (selected.available <= LOW_STOCK_THRESHOLD) {
      stockText = `Only ${selected.available} left`;
      stockClass = "font-medium text-primary";
    } else {
      stockText = "In stock";
    }
  }

  const buttonLabel = !size
    ? "Select a size"
    : !canBuy
      ? "Sold out"
      : added
        ? "Added to cart"
        : atLimit
          ? "Maximum in cart"
          : "Add to cart";

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      {/* Gallery */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-border/40">
          {mainImage ? (
            <CloudImage
              key={mainImage.publicId}
              publicId={mainImage.publicId}
              alt={mainImage.alt}
              fill
              priority
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <GarmentIcon
                type={product.categorySlug}
                color={color?.hex ?? undefined}
                className="w-4/5 transition-all duration-500"
              />
            </div>
          )}
          <span className="absolute left-4 top-4 rounded-full bg-surface/90 px-3 py-1 text-xs font-medium uppercase tracking-wider text-muted">
            {AUDIENCE_LABELS[product.audience]}
          </span>
        </div>

        {gallery.length > 1 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {gallery.map((img, i) => (
              <li key={img.publicId}>
                <button
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-pressed={i === activeIndex}
                  className={`relative block h-20 w-16 overflow-hidden rounded-lg border transition-opacity ${
                    i === activeIndex
                      ? "border-primary"
                      : "border-border opacity-70 hover:opacity-100"
                  }`}
                >
                  <CloudImage
                    publicId={img.publicId}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Details and choices */}
      <div>
        <Eyebrow>{product.categoryName}</Eyebrow>
        <h1 className="mt-3 font-heading text-4xl text-primary md:text-5xl">
          {product.name}
        </h1>
        <p className="mt-4 text-2xl text-foreground">
          {showFrom ? "From " : ""}
          {formatETB(price)}
        </p>
        <p className="mt-5 max-w-lg leading-relaxed text-muted">
          {product.description}
        </p>

        {/* Color */}
        <div className="mt-8">
          <p className="text-sm font-medium text-foreground">
            Color: <span className="font-normal text-muted">{colorName}</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            {colors.map((c) => {
              const outOfStock = !variants.some(
                (v) => v.color === c.name && v.available > 0,
              );
              const isSelected = c.name === colorName;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => chooseColor(c.name)}
                  aria-pressed={isSelected}
                  aria-label={outOfStock ? `${c.name} (sold out)` : c.name}
                  title={c.name}
                  className={`h-10 w-10 rounded-full border border-border transition-shadow ${
                    isSelected
                      ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                      : ""
                  } ${outOfStock ? "opacity-40" : ""}`}
                  style={{ backgroundColor: c.hex ?? undefined }}
                />
              );
            })}
          </div>
        </div>

        {/* Size */}
        <div id="size-picker" className="mt-6">
          <p className="text-sm font-medium text-foreground">Size</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {sizes.map((s) => {
              const v = variantFor(s);
              const soldOut = !v || v.available === 0;
              const isSelected = s === size;
              return (
                <button
                  key={s}
                  type="button"
                  disabled={soldOut}
                  onClick={() => setSize(s)}
                  aria-pressed={isSelected}
                  aria-label={soldOut ? `${s} (sold out)` : s}
                  className={`min-h-11 min-w-14 rounded-full border px-4 text-sm font-medium transition-colors ${
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : soldOut
                        ? "cursor-not-allowed border-border text-muted/60 line-through"
                        : "border-border bg-surface text-foreground hover:border-primary"
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
          <p className={`mt-3 text-sm ${stockClass}`} aria-live="polite">
            {stockText}
          </p>
          {inCart > 0 && (
            <p className="mt-1 text-sm text-muted" aria-live="polite">
              {inCart} in your cart
            </p>
          )}
        </div>

        {/* Add to cart */}
        <button
          ref={buyButtonRef}
          type="button"
          onClick={addToCart}
          disabled={!canAdd}
          className="mt-8 w-full rounded-full bg-primary px-6 py-4 text-sm font-medium tracking-wide text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:min-w-64"
        >
          {buttonLabel}
        </button>
        <span className="sr-only" aria-live="polite">
          {added ? "Added to cart" : ""}
        </span>

        {selected && (
          <p className="mt-6 text-xs text-muted">SKU: {selected.sku}</p>
        )}
      </div>

      {/* Sticky buy bar: phones and tablets only, shown when the main button is off-screen */}
      {!buyButtonVisible && (
        <div
          className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-4 pt-3 backdrop-blur lg:hidden"
          style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        >
          <div className="mx-auto flex max-w-6xl items-center gap-4">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                {product.name}
              </p>
              <p className="text-sm text-muted">
                {showFrom ? "From " : ""}
                {formatETB(price)}
              </p>
            </div>
            <button
              type="button"
              onClick={size ? addToCart : scrollToSizes}
              disabled={Boolean(size) && !canAdd}
              className="shrink-0 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {buttonLabel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
