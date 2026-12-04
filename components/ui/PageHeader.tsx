type Props = {
  eyebrow: string;
  title: string;
  intro?: string;
};

export default function PageHeader({ eyebrow, title, intro }: Props) {
  return (
    <header className="max-w-2xl">
      <p className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.25em] text-muted">
        <span className="h-px w-8 bg-accent" />
        {eyebrow}
      </p>
      <h1 className="mt-3 font-heading text-4xl text-primary md:text-5xl">
        {title}
      </h1>
      {intro && (
        <p className="mt-4 text-lg leading-relaxed text-muted">{intro}</p>
      )}
    </header>
  );
}
