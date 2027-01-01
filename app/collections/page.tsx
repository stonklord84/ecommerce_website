import type { Metadata } from "next";
import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import ShopLayout from "@/components/ShopLayout";
import { getCollections } from "@/lib/products";
import { BRAND, defaultShareImage, shareMetadata } from "@/lib/seo";

export const revalidate = 3600;

const title = `Mulberry Silk & Wool Silk Scarf Collections | ${BRAND}`;
const description =
  "Shop mulberry silk scarves and wool silk scarves by collection: paisley, floral and winter designs with hand-rolled hems, designed in Ontario, Canada.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title,
    description,
    ...shareMetadata({ title, description, path: "/collections", image: await defaultShareImage(), type: "website" }),
  };
}

export default async function CollectionsPage() {
  const collections = await getCollections();

  return (
    <ShopLayout title="Our Collections" intro="Mulberry silk and wool-silk scarves, designed in Ontario, Canada.">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {collections.map((collection) => (
          <Link
            key={collection.slug}
            href={`/collections/${collection.slug}`}
            className="group border border-line bg-white p-[18px] text-center transition duration-300 ease-silk hover:border-gold"
          >
            <ProductImage
              src={collection.products[0]?.image_urls[0] ?? null}
              alt={`${collection.name} collection`}
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="mb-4"
            />
            <h2 className="mb-1.5 font-serif text-xl font-semibold group-hover:text-gold">{collection.name}</h2>
            <p className="text-xs text-muted">{collection.description}</p>
          </Link>
        ))}
      </div>
    </ShopLayout>
  );
}
