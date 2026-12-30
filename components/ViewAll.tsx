"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { viewAllStyle } from "./viewAllStyle";

// Hides its children behind a "View all…" button that expands them in place. They are
// always in the page's HTML, so search engines still see them.
export default function ViewAll({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const content = useRef<HTMLDivElement>(null);

  // The button disappears once clicked, so keyboard focus moves to what it revealed.
  useEffect(() => {
    if (open) content.current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <>
      <div ref={content} hidden={!open} tabIndex={-1} className="outline-none">
        {children}
      </div>
      {!open && (
        <div className="mt-6 text-center">
          <button type="button" onClick={() => setOpen(true)} className={viewAllStyle}>
            {label}
          </button>
        </div>
      )}
    </>
  );
}
