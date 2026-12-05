import Link from "next/link";
import LinkPending from "@/components/ui/LinkPending";

type Props = {
  href: string;
  active: boolean;
  children: React.ReactNode;
};

export default function FilterChip({ href, active, children }: Props) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={`relative inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-surface text-foreground hover:border-primary hover:text-primary"
      }`}
    >
      {children}
      <LinkPending />
    </Link>
  );
}
