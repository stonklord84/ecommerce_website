import type { Collection } from "./products";

// Search titles and descriptions for the collection pages, by collection slug. A
// collection added later in Supabase falls back to its own name and description.
const COLLECTION_SEO: Record<string, { title: string; description: string }> = {
  "heritage-silk": {
    title: "Heritage Silk Collection: Paisley Mulberry Silk Scarves",
    description:
      "Paisley silk scarves in 100% Grade 6A mulberry silk, 14 momme twill with hand-rolled hems. 70 x 70 cm, designed in Ontario, Canada. Gift box included.",
  },
  "spring-flora": {
    title: "Spring Flora Collection: Floral Mulberry Silk Scarves",
    description:
      "Floral silk scarves in 100% Grade 6A mulberry silk, 14 momme twill with hand-rolled hems. 70 x 70 cm, designed in Ontario, Canada. Gift box included.",
  },
  "winter-classics": {
    title: "Winter Classics Collection: Wool Silk Scarves",
    description:
      "Lightweight, warm wool silk scarves in polka dot, paisley and houndstooth. 70% wool, 30% mulberry silk, 70 x 70 cm, designed in Ontario, Canada.",
  },
  "winter-heritage-paisley": {
    title: "Winter Heritage Paisley Collection: Paisley Wool Silk Scarves",
    description:
      "Paisley wool silk scarves in blue, brown, sage and red. 70% wool, 30% mulberry silk with hand-rolled hems, 70 x 70 cm, designed in Ontario, Canada.",
  },
};

export function collectionSeo(collection: Collection): { title: string; description: string } {
  return (
    COLLECTION_SEO[collection.slug] ?? {
      title: `${collection.name} Collection`,
      description: collection.description,
    }
  );
}
