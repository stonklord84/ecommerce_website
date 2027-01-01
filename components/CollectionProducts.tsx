import type { CollectionWithProducts } from "@/lib/products";
import Price from "./Price";
import ProductCard from "./ProductCard";

// A collection's details bar and product cards: on its homepage tab and its own page.
export default function CollectionProducts({ collection }: { collection: CollectionWithProducts }) {
  const lowestPriced = collection.products.reduce(
    (min, p) => (p.price_cad < min.price_cad ? p : min),
    collection.products[0],
  );

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded border border-line bg-white px-5 py-4">
        <div className="flex flex-wrap gap-5 text-xs text-muted">
          {collection.specs.map((spec) => (
            <div key={spec.label}>
              {spec.label}:<strong className="ml-1 text-ink">{spec.value}</strong>
            </div>
          ))}
        </div>
        {lowestPriced && (
          <div className="font-serif text-[22px] font-semibold text-gold">
            <Price product={lowestPriced} />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {collection.products.map((product) => (
          <ProductCard key={product.id} product={product} description={collection.description} />
        ))}
      </div>
    </>
  );
}
