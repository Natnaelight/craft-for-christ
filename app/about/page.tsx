import type { Metadata } from "next";
import { site } from "@/lib/site";
import PageHeader from "@/components/ui/PageHeader";
import ButtonLink from "@/components/ui/ButtonLink";

export const metadata: Metadata = {
  title: "About",
  description: `The story behind ${site.name}.`,
};

// PLACEHOLDER COPY: replace with what is true about your brand.
const beliefs = [
  {
    title: "Faith in everyday life",
    text: "Faith is not only for Sundays. Our designs are made to be worn on ordinary days and to start quiet conversations.",
  },
  {
    title: "Thoughtful design",
    text: "Every piece begins with a message worth wearing, in a design simple enough to fit into any wardrobe.",
  },
  {
    title: "Clothing for the whole family",
    text: "Men, women and children can all find something to wear, and something to share.",
  },
];

export default function AboutPage() {
  const { story } = site;

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <PageHeader
          eyebrow="Our story"
          title={story.title}
          intro="Faith-inspired clothing made for everyday life."
        />

        <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-4 leading-relaxed text-muted">
            {story.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <figure className="rounded-2xl bg-primary p-8 text-primary-foreground">
            <blockquote className="font-heading text-2xl italic leading-snug md:text-3xl">
              &ldquo;{story.verse}&rdquo;
            </blockquote>
            <figcaption className="mt-4 text-xs uppercase tracking-[0.25em] text-primary-foreground/70">
              {story.verseRef}
            </figcaption>
          </figure>
        </div>
      </div>

      <section className="border-y border-border bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-3">
          {beliefs.map((b, i) => (
            <div key={b.title}>
              <p className="font-heading text-4xl text-accent">0{i + 1}</p>
              <h2 className="mt-3 font-heading text-xl text-primary">
                {b.title}
              </h2>
              <p className="mt-2 leading-relaxed text-muted">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 text-center">
        <h2 className="font-heading text-3xl text-primary">
          Find something to wear
        </h2>
        <div className="mt-6">
          <ButtonLink href="/products">Shop the collection</ButtonLink>
        </div>
      </section>
    </>
  );
}
