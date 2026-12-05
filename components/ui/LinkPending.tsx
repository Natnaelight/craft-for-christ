"use client";

import { useLinkStatus } from "next/link";

// Must be placed INSIDE a <Link>. Shows a pulsing dot while that link's page is loading.
export default function LinkPending() {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden="true"
      className={`absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-accent transition-opacity ${
        pending ? "animate-pulse opacity-100" : "opacity-0"
      }`}
    />
  );
}
