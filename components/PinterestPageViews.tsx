"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Moving between pages doesn't reload the site, so Pinterest is told about each new page here.
// The first page is reported by AnalyticsTags. GA4 needs no equivalent: its enhanced
// measurement picks up these page changes itself.
export default function PinterestPageViews() {
  const pathname = usePathname();
  const reported = useRef(pathname);

  useEffect(() => {
    if (reported.current === pathname) return;
    reported.current = pathname;
    window.pintrk?.("page");
  }, [pathname]);

  return null;
}
