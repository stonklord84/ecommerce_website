import type { Metadata } from "next";
import AnnouncementBar from "@/components/AnnouncementBar";
import Collections from "@/components/Collections";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";
import GuidesPreview from "@/components/GuidesPreview";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import JsonLd from "@/components/JsonLd";
import Journey from "@/components/Journey";
import Philosophy from "@/components/Philosophy";
import SilkLibrary from "@/components/SilkLibrary";
import { type Faq, getFaqs, getGuides, getSilkLibrary } from "@/lib/content";
import { getCollections } from "@/lib/products";
import { BRAND, defaultShareImage, shareMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

// Re-fetch products and content from Supabase at most once an hour
// (the /api/revalidate webhooks make edits show immediately).
export const revalidate = 3600;

// The page title and description come from app/layout.tsx; these are for shared links.
export async function generateMetadata(): Promise<Metadata> {
  return shareMetadata({
    title: `${BRAND} | Luxury Silk Scarves & Accessories`,
    description:
      "100% Grade 6A mulberry silk scarves with hand-rolled edges, designed in Ontario, Canada. Gift box included.",
    path: "/",
    image: await defaultShareImage(),
    type: "website",
  });
}

function buildJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${site.url}/#organization`,
        name: site.name,
        url: site.url,
        slogan: site.slogan,
        description:
          "Lumière East brings together Eastern-inspired heritage and contemporary elegance through 100% mulberry silk and wool-silk blend scarves.",
        address: {
          "@type": "PostalAddress",
          addressRegion: "Ontario",
          addressCountry: "CA",
        },
        contactPoint: {
          "@type": "ContactPoint",
          email: site.email,
          telephone: site.phone,
          contactType: "customer service",
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${site.url}/#faq`,
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    ],
  };
}

export default async function Home() {
  const [collections, faqs, libraryCards, guides] = await Promise.all([
    getCollections(),
    getFaqs(),
    getSilkLibrary(),
    getGuides(3),
  ]);

  return (
    <>
      <JsonLd data={buildJsonLd(faqs)} />
      <AnnouncementBar />
      <Header />
      <main>
        <Hero />
        <Philosophy />
        <Collections collections={collections} />
        <Journey />
        <SilkLibrary cards={libraryCards} />
        <GuidesPreview guides={guides} />
        <FAQ faqs={faqs} />
      </main>
      <Footer />
    </>
  );
}
