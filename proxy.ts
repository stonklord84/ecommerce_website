import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// On a visitor's first page load, picks their default currency from their country
// (Canada → CAD, everywhere else → USD) and stores it in the "currency" cookie,
// which lib/currency.ts reads in the browser.
//
// Product pages are cached in two versions, so the price search engines read matches what
// that visitor pays: USD visitors are quietly served /products/<slug>/usd at the same URL.
export function proxy(request: NextRequest) {
  // Only Vercel adds this header, so local dev keeps the CAD default.
  const country = request.headers.get("x-vercel-ip-country");
  const saved = request.cookies.get("currency")?.value;
  const currency = saved ?? (country && country !== "CA" ? "usd" : "cad");

  const url = request.nextUrl.clone();
  const isProduct = /^\/products\/[^/]+\/?$/.test(url.pathname);
  let response = NextResponse.next();
  if (isProduct && currency === "usd") {
    url.pathname = `${url.pathname.replace(/\/$/, "")}/usd`;
    response = NextResponse.rewrite(url);
  }

  if (country && !saved) {
    response.cookies.set("currency", currency, {
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  return response;
}

// Skip API routes, build assets, and files like images and robots.txt.
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
