import type { Metadata } from "next";
import ProductPage, { productMetadata } from "@/components/ProductPage";
import { getProductSlugs } from "@/lib/products";

// The USD version, for visitors outside Canada. proxy.ts serves it at /products/[slug].
// Re-fetch from Supabase at most once an hour. Products added after a build
// are rendered on their first visit; unknown slugs return a 404.
export const revalidate = 3600;

// Pre-build a page for every product that exists in Supabase at build time.
export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]/usd">): Promise<Metadata> {
  return productMetadata((await params).slug);
}

export default async function ProductUsdPage({ params }: PageProps<"/products/[slug]/usd">) {
  return <ProductPage slug={(await params).slug} currency="usd" />;
}
