"use client";

import "./globals.css";

type Props = {
  error: Error & { digest?: string };
  retry: () => void;
};

// Replaces the whole page (including the layout), so it needs its own html and body
export default function GlobalError({ error, retry }: Props) {
  return (
    <html lang="en">
      <body className="bg-background text-foreground">
        <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-4 text-center">
          <h1 className="text-3xl font-semibold text-primary">
            Something went wrong
          </h1>
          <p className="mt-3 text-muted">Please try again in a moment.</p>
          <button
            type="button"
            onClick={() => retry()}
            className="mt-8 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground"
          >
            Try again
          </button>
          {error.digest && (
            <p className="mt-6 text-xs text-muted">Reference: {error.digest}</p>
          )}
        </div>
      </body>
    </html>
  );
}
