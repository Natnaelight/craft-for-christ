import ProductCard from "./ProductCard";
import type { ProductSummary } from "@/lib/products";

const layouts = {
  four: "grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4",
  shop: "grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4",
};

type Props = {
  products: ProductSummary[];
  layout?: keyof typeof layouts;
};

export default function ProductGrid({ products, layout = "shop" }: Props) {
  return (
    <div className={`grid ${layouts[layout]}`}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
