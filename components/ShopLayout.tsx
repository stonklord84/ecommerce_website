import type { ReactNode } from "react";
import AnnouncementBar from "./AnnouncementBar";
import Footer from "./Footer";
import Header from "./Header";

// Shared page shell for the collections index and each collection.
export default function ShopLayout({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="mx-auto max-w-[1280px] px-6 py-[70px]">
        <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-[3px] text-gold">Collections</p>
        <h1 className="mb-4 text-center font-serif text-[34px] font-normal uppercase leading-[1.15] tracking-[2px] sm:text-[42px]">
          {title}
        </h1>
        <p className="mx-auto mb-12 max-w-[560px] text-center text-sm leading-[1.7] text-muted">{intro}</p>
        {children}
      </main>
      <Footer />
    </>
  );
}
