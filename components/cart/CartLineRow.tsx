"use client";

import Link from "next/link";
import CloudImage from "@/components/CloudImage";
import GarmentIcon from "@/components/GarmentIcon";
import { MAX_LINE_QUANTITY } from "@/lib/cart";
import type { PricedLine } from "@/lib/cart-view";
import { LOW_STOCK_THRESHOLD } from "@/lib/catalog";
import { formatETB } from "@/lib/money";
import QuantityStepper from "./QuantityStepper";

type Props = {
  item: PricedLine; // what the server knows: name, price, stock, photo
  quantity: number; // what the customer has right now
  onQuantity: (quantity: number) => void;
  onRemove: () => void;
  onNavigate: () => void; // closes the drawer when a link is followed
};

export default function CartLineRow({
  item,
  quantity,
  onQuantity,
  onRemove,
  onNavigate,
}: Props) {
  const max = Math.min(MAX_LINE_QUANTITY, item.available);
  const href = `/products/${item.productSlug}`;
  const fullName = `${item.productName}, ${item.color}, ${item.size}`;

  return (
    <li className="flex gap-4 py-5">
      {/* The photo is a second link to the same place, so keyboard users skip it */}
      <Link
        href={href}
        onClick={onNavigate}
        tabIndex={-1}
        aria-hidden="true"
        className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-border/40"
      >
        {item.image ? (
          <CloudImage
            publicId={item.image.publicId}
            alt=""
            fill
            sizes="96px"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center p-1">
            <GarmentIcon
              type={item.categorySlug}
              color={item.colorHex ?? undefined}
              className="w-full"
            />
          </div>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={href}
              onClick={onNavigate}
              className="block font-heading text-lg leading-snug text-foreground hover:text-primary"
            >
              {item.productName}
            </Link>
            <p className="mt-0.5 text-sm text-muted">
              {item.color} / {item.size}
            </p>
          </div>
          <p className="shrink-0 text-sm font-medium text-foreground">
            {formatETB(item.unitPrice * quantity)}
          </p>
        </div>

        {item.available <= LOW_STOCK_THRESHOLD && (
          <p className="mt-1 text-xs font-medium text-primary">
            Only {item.available} left
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <QuantityStepper
            quantity={quantity}
            max={max}
            label={fullName}
            onChange={onQuantity}
          />
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${fullName} from cart`}
            className="min-h-11 px-2 text-sm text-muted underline-offset-4 hover:text-primary hover:underline"
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
