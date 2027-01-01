"use client";

import { useSyncExternalStore } from "react";
import { readTab, saveTab, subscribeTab } from "@/lib/collection-tab";
import type { CollectionWithProducts } from "@/lib/products";
import BespokePanel from "./BespokePanel";
import CollectionProducts from "./CollectionProducts";
import SectionHeader from "./SectionHeader";

type CollectionsProps = {
  collections: CollectionWithProducts[];
};

// The open tab lives in lib/collection-tab.ts (remembered for the browser tab's session).
const BESPOKE = "bespoke";

export default function Collections({ collections }: CollectionsProps) {
  // The page is pre-rendered with the first tab; the saved one applies right after load.
  const saved = useSyncExternalStore(subscribeTab, readTab, () => null);
  const slugs = [...collections.map((c) => c.slug), BESPOKE];
  const active = Math.max(0, slugs.indexOf(saved ?? ""));
  const tabs = [...collections.map((c) => c.name), "Atelier Bespoke"];
  const collection = collections[active];

  return (
    <section id="collections" className="mx-auto max-w-[1280px] px-6 py-[70px]">
      <SectionHeader
        eyebrow="Curated Collections"
        title="Four Expressions of Style & Atelier Bespoke"
      />

      <div role="tablist" className="mb-[30px] flex flex-wrap justify-center gap-2.5">
        {tabs.map((tab, i) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={i === active}
            onClick={() => saveTab(slugs[i])}
            className={`cursor-pointer rounded-[2px] border px-[18px] py-2.5 text-xs uppercase tracking-[1px] transition duration-300 ease-silk ${
              i === active ? "border-gold bg-gold text-white" : "border-line bg-white"
            }`}
          >
            {i + 1}. {tab}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {!collection ? (
          <BespokePanel />
        ) : (
          <CollectionProducts collection={collection} />
        )}
      </div>
    </section>
  );
}
