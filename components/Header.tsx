import Link from "next/link";
import { site } from "@/lib/site";
import Logo from "./Logo";
import MobileNav from "./MobileNav";
import SearchForm from "./SearchForm";
import CartButton from "./cart/CartButton";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4">
        <Logo />

        <nav className="hidden items-center gap-8 md:flex">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-foreground transition-colors hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <div className="mr-2 hidden w-56 md:block">
            <SearchForm id="search-desktop" />
          </div>
          <CartButton />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
