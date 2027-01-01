import type { Metadata } from "next";
import ProductPage, { productMetadata } from "@/components/ProductPage";
import { getProductSlugs } from "@/lib/products";

// The CAD version, for visitors in Canada.
// Re-fetch from Supabase at most once an hour. Products added after a build
// are rendered on their first visit; unknown slugs return a 404.
export const revalidate = 3600;

// Pre-build a page for every product that exists in Supabase at build time.
export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  return productMetadata((await params).slug);
}

export default async function ProductCadPage({ params }: PageProps<"/products/[slug]">) {
  return <ProductPage slug={(await params).slug} currency="cad" />;
}
