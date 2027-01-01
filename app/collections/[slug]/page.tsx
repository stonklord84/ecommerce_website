import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CollectionProducts from "@/components/CollectionProducts";
import ShopLayout from "@/components/ShopLayout";
import { viewAllStyle } from "@/components/viewAllStyle";
import { collectionSeo } from "@/lib/collection-seo";
import { getCollection, getCollections } from "@/lib/products";
import { BRAND, shareMetadata } from "@/lib/seo";

// Collections added in Supabase after a build get a page on their first visit.
export const revalidate = 3600;

export async function generateStaticParams() {
  const collections = await getCollections();
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const collection = await getCollection((await params).slug);
  if (!collection) return {};

  const seo = collectionSeo(collection);
  const title = `${seo.title} | ${BRAND}`;
  return {
    title,
    description: seo.description,
    ...shareMetadata({
      title,
      description: seo.description,
      path: `/collections/${collection.slug}`,
      image: collection.products[0]?.image_urls[0] ?? null,
      type: "website",
    }),
  };
}

export default async function CollectionPage({ params }: PageProps<"/collections/[slug]">) {
  const collection = await getCollection((await params).slug);
  if (!collection) notFound();

  return (
    <ShopLayout title={collection.name} intro={collection.description}>
      <CollectionProducts collection={collection} />
      <div className="mt-12 text-center">
        <Link href="/collections" className={viewAllStyle}>
          View all collections
        </Link>
      </div>
    </ShopLayout>
  );
}
