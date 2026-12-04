"use client";

import { useActionState } from "react";
import { sendContactMessage } from "@/app/contact/actions";
import type { ContactState } from "@/lib/contact";

const initialState: ContactState = { status: "idle" };

const inputBase =
  "mt-2 w-full rounded-xl border bg-surface px-4 py-3 text-base text-foreground placeholder:text-muted focus:border-primary";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-sm text-danger"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default function ContactForm() {
  const [state, formAction, pending] = useActionState(
    sendContactMessage,
    initialState,
  );

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="rounded-2xl border border-border bg-surface p-8 text-center"
      >
        <p className="font-heading text-2xl text-primary">Thank you</p>
        <p className="mt-2 text-muted">
          Your message has been sent. We will reply to you by email as soon as
          we can.
        </p>
      </div>
    );
  }

  const errors = state.errors ?? {};
  const values = state.values;

  return (
    <form action={formAction} className="space-y-5">
      {state.message && (
        <p
          role="alert"
          className="rounded-xl border border-danger px-4 py-3 text-sm text-danger"
        >
          {state.message}
        </p>
      )}

      <Field id="name" label="Your name" error={errors.name}>
        <input
          id="name"
          name="name"
          type="text"
          required
          maxLength={80}
          autoComplete="name"
          defaultValue={values?.name}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "name-error" : undefined}
          className={`${inputBase} ${errors.name ? "border-danger" : "border-border"}`}
        />
      </Field>

      <Field id="email" label="Email address" error={errors.email}>
        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={120}
          autoComplete="email"
          defaultValue={values?.email}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          className={`${inputBase} ${errors.email ? "border-danger" : "border-border"}`}
        />
      </Field>

      <Field id="message" label="Message" error={errors.message}>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          maxLength={2000}
          defaultValue={values?.message}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "message-error" : undefined}
          className={`${inputBase} ${errors.message ? "border-danger" : "border-border"}`}
        />
      </Field>

      {/* Honeypot: hidden from people, tempting to bots */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
      >
        <label htmlFor="website">Leave this field empty</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-primary px-6 py-4 text-sm font-medium tracking-wide text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-48"
      >
        {pending ? "Sending..." : "Send message"}
      </button>
    </form>
  );
}
