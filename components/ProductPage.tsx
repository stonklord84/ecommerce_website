import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Currency } from "@/lib/currency";
import { getProduct, isOutOfStock } from "@/lib/products";
import { breadcrumbJsonLd, firstSentence, productSeoName, productTitle, shareMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import JsonLd from "./JsonLd";
import ProductDetail from "./ProductDetail";

// Shared by the two cached versions of every product page: /products/[slug] (CAD) and
// /products/[slug]/usd. proxy.ts picks the version; visitors always see /products/[slug].

export async function productMetadata(slug: string): Promise<Metadata> {
  const product = await getProduct(slug);
  if (!product) return {};

  const title = productTitle(product);
  const description =
    product.description ??
    `${product.name} — ${product.collection.description} Hand-rolled hems, designed in Ontario, Canada.`;

  return {
    title,
    description,
    ...shareMetadata({
      title,
      description: firstSentence(description),
      path: `/products/${product.slug}`,
      image: product.image_urls[0] ?? null,
    }),
  };
}

export default async function ProductPage({ slug, currency }: { slug: string; currency: Currency }) {
  const product = await getProduct(slug);
  if (!product) notFound();

  const { collection } = product;
  const path = `/products/${product.slug}`;
  const price = currency === "usd" ? product.price_usd : product.price_cad;

  return (
    <>
      <meta property="og:type" content="product" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: productSeoName(product),
          description: product.description ?? collection.description,
          ...(product.image_urls.length > 0 && { image: product.image_urls }),
          brand: { "@type": "Brand", name: site.name },
          offers: {
            "@type": "Offer",
            url: `${site.url}${path}`,
            price: price.toFixed(2),
            priceCurrency: currency.toUpperCase(),
            availability: isOutOfStock(product) ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
          },
        }}
      />
      <JsonLd data={breadcrumbJsonLd([collection.name, `/collections/${collection.slug}`], [product.name, path])} />
      <ProductDetail product={product} currency={currency} />
    </>
  );
}
