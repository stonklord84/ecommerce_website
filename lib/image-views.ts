// What each product photo shows, by file name (without extension), for its alt text.
// Photos that fit none of these views (on a handbag, fabric close-ups, collection
// posters) are left out on purpose, and so is any new photo until it's added here:
// their alt text simply has no view. File names containing "packaging" need no entry.
export type ImageView =
  | "flat lay"
  | "worn as a neck scarf"
  | "worn as a head scarf"
  | "hand-rolled edge detail"
  | "gift box packaging";

const FILES: Record<ImageView, string[]> = {
  "flat lay": [
    "noir-gold-paisley-09-final", "turquoise-baroque-paisley-01-sq", "azure-medallion-paisley-01-sq",
    "golden-medallion-paisley-07-sq", "emerald-flora-cover-hires", "midnight-flora-cover", "blue-peony-01-sq",
    "blush-peony-cover", "navy-polka-dot-paisley-01-cover", "crimson-garden-paisley-07-cover",
    "sage-garden-paisley-05-cover", "heritage-houndstooth-01-cover", "blue-ivory-cover", "brown-navy-cover",
    "sage-cover", "blue-red-cover",
  ],
  "worn as a neck scarf": [
    "noir-gold-paisley-02-sq", "noir-gold-paisley-03-sq",
    "turquoise-baroque-paisley-03-sq", "turquoise-baroque-paisley-04-sq", "turquoise-baroque-paisley-05-sq",
    "turquoise-baroque-paisley-06-sq",
    "azure-medallion-paisley-02-sq", "azure-medallion-paisley-03-sq", "azure-medallion-paisley-04-sq",
    "golden-medallion-paisley-02-sq", "golden-medallion-paisley-03-sq", "golden-medallion-paisley-04-sq",
    "emerald-flora-02-sq", "emerald-flora-03-sq",
    "blue-peony-02-sq", "blue-peony-03-sq",
    "blush-peony-02-sq", "blush-peony-03-sq",
    "navy-polka-dot-paisley-g2-sq3", "navy-polka-dot-paisley-g5-sq3",
    "crimson-garden-paisley-g3-sq3", "crimson-garden-paisley-g6-sq3",
    "sage-garden-paisley-g3-sq3",
    "heritage-houndstooth-g2-sq3", "heritage-houndstooth-g3-sq3",
    "blue-ivory-03-sq2", "blue-ivory-04-sq2", "blue-ivory-05-sq2",
    "brown-navy-03-sq2", "brown-navy-04-sq2", "brown-navy-05-sq2",
    "sage-02-sq2", "sage-04-sq2", "sage-05-sq2",
    "blue-red-05-sq2", "blue-red-06-sq2", "blue-red-07-sq2",
  ],
  "worn as a head scarf": [
    "noir-gold-paisley-04-sq", "noir-gold-paisley-06-sq", "noir-gold-paisley-07-sq",
    "turquoise-baroque-paisley-07-sq", "turquoise-baroque-paisley-09-sq",
    "azure-medallion-paisley-07-sq",
    "golden-medallion-paisley-06-sq",
    "emerald-flora-05-sq", "emerald-flora-07-sq",
    "blue-peony-04-sq", "blue-peony-06-sq",
    "blush-peony-04-sq", "blush-peony-06-sq",
    "navy-polka-dot-paisley-g3-sq3", "navy-polka-dot-paisley-g4-sq3",
    "crimson-garden-paisley-g2-sq3", "crimson-garden-paisley-g4-sq3",
    "sage-garden-paisley-g4-sq3", "sage-garden-paisley-g6-sq3",
    "heritage-houndstooth-g4-sq3", "heritage-houndstooth-g8-sq3",
    "blue-ivory-02-sq2", "blue-ivory-06-sq2",
    "brown-navy-02-sq2", "brown-navy-06-sq2",
    "sage-03-sq3", "sage-06-sq2",
    "blue-red-03-sq2",
  ],
  "hand-rolled edge detail": ["blush-peony-01-sq", "crimson-garden-paisley-g1-sq3", "sage-garden-paisley-g2-sq3"],
  "gift box packaging": ["blue-ivory-08-sq2", "brown-navy-08-sq2", "sage-08-sq2", "blue-red-02-sq2", "blue-red-08-sq2"],
};

const VIEW_BY_FILE = new Map(
  Object.entries(FILES).flatMap(([view, files]) => files.map((file) => [file, view as ImageView] as const)),
);

export function imageView(url: string): ImageView | null {
  const file = decodeURIComponent(url.split("/").pop() ?? "").replace(/\.\w+$/, "");
  return VIEW_BY_FILE.get(file) ?? (file.includes("packaging") ? "gift box packaging" : null);
}
