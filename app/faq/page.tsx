import type { Metadata } from "next";
import { faqGroups } from "@/lib/faq";
import PageHeader from "@/components/ui/PageHeader";
import ButtonLink from "@/components/ui/ButtonLink";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about ordering, payment, delivery and sizing.",
};

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <PageHeader
        eyebrow="Help"
        title="Frequently asked questions"
        intro="Quick answers about ordering, payment and delivery."
      />

      <div className="mt-12 space-y-12">
        {faqGroups.map((group) => (
          <section key={group.title}>
            <h2 className="font-heading text-2xl text-primary">
              {group.title}
            </h2>
            <div className="mt-4 divide-y divide-border border-y border-border">
              {group.items.map((item) => (
                <details key={item.question} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium text-foreground [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="shrink-0 text-muted transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </summary>
                  <p className="mt-3 leading-relaxed text-muted">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-16 rounded-2xl border border-border bg-surface p-8 text-center">
        <p className="font-heading text-2xl text-primary">
          Still have a question?
        </p>
        <p className="mt-2 text-muted">We are happy to help.</p>
        <div className="mt-6">
          <ButtonLink href="/contact">Contact us</ButtonLink>
        </div>
      </div>
    </div>
  );
}
