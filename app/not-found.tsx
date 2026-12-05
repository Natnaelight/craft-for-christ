import GarmentIcon from "@/components/GarmentIcon";
import SearchForm from "@/components/SearchForm";
import ButtonLink from "@/components/ui/ButtonLink";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center md:py-28">
      <GarmentIcon type="t-shirts" className="w-28 opacity-80" />
      <p className="mt-8 font-heading text-7xl text-primary">404</p>
      <h1 className="mt-2 font-heading text-3xl text-primary">
        This page could not be found
      </h1>
      <p className="mt-3 text-muted">
        The page may have moved, or the address may have a typo. Try searching,
        or head back to the shop.
      </p>

      <div className="mt-8 w-full max-w-sm">
        <SearchForm id="search-404" placeholder="Search the shop" />
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/products">Browse the shop</ButtonLink>
        <ButtonLink href="/" variant="outline">
          Back to home
        </ButtonLink>
      </div>
    </div>
  );
}
