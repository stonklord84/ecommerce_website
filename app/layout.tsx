import type { Metadata } from "next";
import { Cormorant_Garamond, Montserrat } from "next/font/google";
import AnalyticsTags from "@/components/AnalyticsTags";
import ConciergeButton from "@/components/ConciergeButton";
import PinterestPageViews from "@/components/PinterestPageViews";
import { PINTEREST_TAG_ID } from "@/lib/analytics";
import { site } from "@/lib/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title:
    "LUMIÈRE EAST | Where East Meets West — Mulberry Silk & Wool Blend Accessories",
  description:
    "Lumière East brings together Eastern-inspired heritage and contemporary elegance through 100% Grade 6A Mulberry silk and fine wool-blend scarves. Hand-rolled hems and thoughtful craftsmanship.",
  verification: {
    google: "50xHKutEa7W7BUcz3MKSGEXbI7yh_TsWD9RXZebrdjU",
    other: {
      "facebook-domain-verification": "t09f9pebxza6iqn73lxcdih2rjjae0",
      "p:domain_verify": "202f04bdac4e5f2911f135673969f1c5",
    }
  }
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${montserrat.variable} h-full antialiased`}
    >
      <head>
        <AnalyticsTags />
      </head>
      <body className="min-h-full bg-cream font-sans leading-[1.6] text-ink">
        {children}
        <ConciergeButton />
        <PinterestPageViews />
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element -- tracking pixel */}
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            alt=""
            src={`https://ct.pinterest.com/v3/?event=init&tid=${PINTEREST_TAG_ID}&noscript=1`}
          />
        </noscript>
      </body>
    </html>
  );
}
