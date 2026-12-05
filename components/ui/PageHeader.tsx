import Eyebrow from "./Eyebrow";

type Props = {
  eyebrow: string;
  title: string;
  intro?: string;
};

export default function PageHeader({ eyebrow, title, intro }: Props) {
  return (
    <header className="max-w-2xl">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="mt-3 font-heading text-4xl text-primary md:text-5xl">
        {title}
      </h1>
      {intro && (
        <p className="mt-4 text-lg leading-relaxed text-muted">{intro}</p>
      )}
    </header>
  );
}
