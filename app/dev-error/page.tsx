"use client";

import { useState } from "react";

export default function DevErrorPage() {
  const [broken, setBroken] = useState(false);
  if (broken) throw new Error("Test error: this is on purpose");

  return (
    <div className="p-10">
      <button
        type="button"
        onClick={() => setBroken(true)}
        className="rounded-full bg-primary px-6 py-3 text-primary-foreground"
      >
        Break this page
      </button>
    </div>
  );
}
