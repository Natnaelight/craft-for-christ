"use client";

import { useEffect } from "react";
import ButtonLink from "@/components/ui/ButtonLink";

type Props = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function ErrorPage({ error, retry }: Props) {
  // For now this writes to the browser console. Session 47 sends it to error monitoring.
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center md:py-28">
      <p className="font-heading text-5xl text-primary">Oops</p>
      <h1 className="mt-3 font-heading text-3xl text-primary">
        Something went wrong
      </h1>
      <p className="mt-3 text-muted">
        We could not load this page. This is on our side, not yours. Please try
        again.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-medium tracking-wide text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Try again
        </button>
        <ButtonLink href="/" variant="outline">
          Back to home
        </ButtonLink>
      </div>

      {error.digest && (
        <p className="mt-8 text-xs text-muted">Reference: {error.digest}</p>
      )}
    </div>
  );
}
