"use client";

type Props = {
  quantity: number;
  max: number;
  label: string; // used for screen readers, e.g. "Grace Hoodie, Black, M"
  onChange: (quantity: number) => void;
};

const buttonClass =
  "flex h-11 w-11 items-center justify-center text-lg text-foreground transition-colors hover:text-primary disabled:cursor-not-allowed disabled:opacity-40";

export default function QuantityStepper({
  quantity,
  max,
  label,
  onChange,
}: Props) {
  return (
    <div
      role="group"
      aria-label={`Quantity for ${label}`}
      className="inline-flex items-center rounded-full border border-border bg-surface"
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={quantity <= 1}
        onClick={() => onChange(quantity - 1)}
        className={buttonClass}
      >
        &minus;
      </button>
      <span
        className="min-w-8 text-center text-sm font-medium"
        aria-live="polite"
      >
        {quantity}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={quantity >= max}
        onClick={() => onChange(quantity + 1)}
        className={buttonClass}
      >
        +
      </button>
    </div>
  );
}
