import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import AnnouncementBar from "@/components/AnnouncementBar";
import ClearCart from "@/components/ClearCart";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PurchaseReport from "@/components/PurchaseReport";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Order Confirmed",
  robots: { index: false },
};

// Where Stripe sends the customer after a successful payment. ?from=cart means
// the cart was paid for, so it's emptied; after Buy Now the cart is left alone.
// ?session_id= is the Stripe Checkout Session, used only to report the sale to analytics.
export default async function CheckoutSuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  const { from, session_id } = await searchParams;

  return (
    <>
      {from === "cart" && <ClearCart />}
      {typeof session_id === "string" && (
        // Streams in afterwards, so a slow Stripe lookup never delays the thank-you message.
        <Suspense fallback={null}>
          <PurchaseReport sessionId={session_id} />
        </Suspense>
      )}
      <AnnouncementBar />
      <Header />
      <main className="mx-auto max-w-[640px] px-6 py-[100px] text-center">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[3px] text-gold">Order Confirmed</p>
        <h1 className="mb-6 font-serif text-[34px] font-normal uppercase leading-[1.15] tracking-[2px] sm:text-[42px]">
          Thank You
        </h1>
        <p className="mb-10 text-sm leading-[1.7] text-muted">
          Your payment was successful. A receipt is on its way to your email, and we&apos;ll be in touch when your
          scarf ships. Questions? Reach us at <strong>{site.email}</strong>.
        </p>
        <Link
          href="/#collections"
          className="inline-block bg-ink px-6 py-4 text-xs font-semibold uppercase tracking-[2px] text-white transition duration-300 ease-silk hover:bg-gold"
        >
          Continue Shopping
        </Link>
      </main>
      <Footer />
    </>
  );
}
