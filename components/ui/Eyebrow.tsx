export default function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.25em] text-muted">
      <span className="h-px w-8 bg-accent" />
      {children}
    </p>
  );
}
