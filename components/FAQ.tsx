import type { Faq } from "@/lib/content";
import SectionHeader from "./SectionHeader";
import ViewAll from "./ViewAll";

// The questions always shown, by their id in the faqs table, in this order: washing,
// silk vs. satin, shipping cost, delivery time. The rest follow in their sort order.
const FEATURED_IDS = [1, 2, 7, 6];

export default function FAQ({ faqs }: { faqs: Faq[] }) {
  if (faqs.length === 0) return null;

  const featured = FEATURED_IDS.flatMap((id) => faqs.find((faq) => faq.id === id) ?? []);
  const ordered = [...featured, ...faqs.filter((faq) => !featured.includes(faq))];
  const rows = ordered.map((faq, i) => <FaqRow key={faq.id} faq={faq} number={i + 1} />);
  const visible = FEATURED_IDS.length;

  return (
    <section id="qa" className="mx-auto max-w-[1280px] px-6 py-[70px]">
      <SectionHeader eyebrow="Client Support" title="Frequently Asked Questions" />
      {rows.slice(0, visible)}
      {rows.length > visible && <ViewAll label="View all questions">{rows.slice(visible)}</ViewAll>}
    </section>
  );
}

function FaqRow({ faq, number }: { faq: Faq; number: number }) {
  return (
    <details open={number === 1} className="group mb-3 rounded-[3px] border border-line bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between px-[22px] py-[18px] font-serif text-[19px] font-semibold [&::-webkit-details-marker]:hidden">
        {number}. {faq.question}
        <span className="transition duration-300 ease-silk group-open:rotate-45">+</span>
      </summary>
      {/* pre-line keeps paragraph breaks typed into the answer in Supabase. */}
      <div className="whitespace-pre-line px-[22px] pb-5 text-sm leading-[1.7] text-muted">{faq.answer}</div>
    </details>
  );
}
