import type { Metadata } from "next";
import { site } from "@/lib/site";
import PageHeader from "@/components/ui/PageHeader";
import ContactForm from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with ${site.name}.`,
};

export default function ContactPage() {
  const { email, phone, whatsapp, hours } = site.contact;

  // Only the details you filled in lib/site.ts are shown
  const details = [
    { label: "Email", value: email, href: `mailto:${email}` },
    {
      label: "Phone",
      value: phone,
      href: `tel:${phone.replace(/[^\d+]/g, "")}`,
    },
    {
      label: "WhatsApp",
      value: whatsapp ? "Chat with us" : "",
      href: `https://wa.me/${whatsapp}`,
    },
    { label: "Hours", value: hours, href: undefined as string | undefined },
  ].filter((d) => d.value !== "");

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <PageHeader
        eyebrow="Get in touch"
        title="Contact us"
        intro="Questions about an order, sizing, or anything else? Send us a message and we will reply by email."
      />

      <div className="mt-12 grid gap-12 lg:grid-cols-5 lg:gap-16">
        <aside className="lg:col-span-2">
          {details.length > 0 ? (
            <dl className="space-y-6">
              {details.map((d) => (
                <div key={d.label}>
                  <dt className="text-xs font-medium uppercase tracking-[0.2em] text-muted">
                    {d.label}
                  </dt>
                  <dd className="mt-1 text-foreground">
                    {d.href ? (
                      <a
                        href={d.href}
                        className="underline-offset-4 hover:text-primary hover:underline"
                        {...(d.href.startsWith("http")
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                      >
                        {d.value}
                      </a>
                    ) : (
                      d.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-muted">
              Use the form and we will get back to you by email.
            </p>
          )}
        </aside>

        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-border bg-surface p-6 md:p-8">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
