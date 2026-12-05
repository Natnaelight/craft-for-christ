import type { Metadata } from "next";
import { Suspense } from "react";
import PageHeader from "@/components/ui/PageHeader";
import ProductBrowser from "@/components/shop/ProductBrowser";
import ProductGridSkeleton from "@/components/shop/ProductGridSkeleton";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Browse the full Craft for Christ collection of faith-inspired clothing.",
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function ProductsPage({ searchParams }: Props) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <PageHeader
        eyebrow="The collection"
        title="Shop"
        intro="Faith-inspired clothing, made for everyday life. Filter by category or by who it is for."
      />

      <div className="mt-10">
        <Suspense fallback={<ProductGridSkeleton />}>
          <ProductBrowser searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
