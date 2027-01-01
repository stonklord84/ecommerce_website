import "server-only";
import type { Metadata } from "next";
import { imageView } from "./image-views";
import { type Collection, getCollections, type ProductWithCollection } from "./products";
import { site } from "./site";

export const BRAND = "LUMIÈRE EAST";

// The photo shared for pages with no picture of their own (homepage, most articles).
const DEFAULT_IMAGE_PRODUCT = "noir-gold-paisley-silk-scarf";

// ─── Product wording ───────────────────────────────────────────────────────

// The material comes from the collection's "Material" spec in Supabase.
export function isWoolBlend(collection: Collection): boolean {
  return collection.specs.some((spec) => /material/i.test(spec.label) && /wool/i.test(spec.value));
}

// The product's name for search engines. Scarves in a "… Paisley" collection leave the
// word out of their own name ("Blue & Ivory"), so it's added back here.
function searchName({ name, collection }: ProductWithCollection): string {
  return /paisley$/i.test(collection.name) && !/paisley/i.test(name) ? `${name} Paisley` : name;
}

// "Noir Gold Paisley Silk Scarf", "Blue & Ivory Paisley Wool Silk Scarf"
export function productSeoName(product: ProductWithCollection): string {
  return `${searchName(product)} ${isWoolBlend(product.collection) ? "Wool Silk Scarf" : "Silk Scarf"}`;
}

export function productTitle(product: ProductWithCollection): string {
  return `${productSeoName(product)} | ${BRAND}`;
}

// "Noir Gold Paisley mulberry silk scarf, flat lay — LUMIÈRE EAST"
export function productImageAlt(product: ProductWithCollection, url: string): string {
  const material = isWoolBlend(product.collection) ? "wool and mulberry silk" : "mulberry silk";
  const view = imageView(url);
  return `${searchName(product)} ${material} scarf${view ? `, ${view}` : ""} — ${BRAND}`;
}

export function firstSentence(text: string): string {
  return text.trim().match(/^[\s\S]*?[.!?](?=\s|$)/)?.[0] ?? text.trim();
}

// ─── Sharing previews ──────────────────────────────────────────────────────

export async function defaultShareImage(): Promise<string | null> {
  const products = (await getCollections()).flatMap((c) => c.products);
  const product = products.find((p) => p.slug === DEFAULT_IMAGE_PRODUCT) ?? products[0];
  return product?.image_urls[0] ?? null;
}

// Canonical link plus matching Open Graph and Twitter Card tags. `type` is left out on
// product pages: Next.js doesn't support "product", so ProductPage renders that tag itself.
export function shareMetadata({
  title,
  description,
  path,
  image,
  type,
}: {
  title: string;
  description: string;
  path: string;
  image: string | null;
  type?: "website" | "article";
}): Pick<Metadata, "alternates" | "openGraph" | "twitter"> {
  const images = image ? [image] : [];
  return {
    alternates: { canonical: path },
    openGraph: { title, description, url: path, images, ...(type && { type }) },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

// ─── Structured data ───────────────────────────────────────────────────────

// Each crumb is [name, path]; Home is added in front.
export function breadcrumbJsonLd(...crumbs: [name: string, path: string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"], ...crumbs].map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: `${site.url}${path}`,
    })),
  };
}
