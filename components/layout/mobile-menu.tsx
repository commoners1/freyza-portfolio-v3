"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { NavLinks } from "./nav-links";

/**
 * Small-screen menu. It closes on Escape (focus back on the button), on a
 * link inside it, on any click outside it (the name in the header, the pill,
 * the page), and whenever the route changes (e.g. the back button).
 */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const pathname = usePathname();
  const [shownFor, setShownFor] = useState(pathname);
  if (pathname !== shownFor) {
    setShownFor(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick, true);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-9 items-center gap-2 rounded-full border border-rule px-3 font-mono text-xs text-ink"
      >
        {open ? "Close" : "Menu"}
        <svg viewBox="0 0 24 24" aria-hidden="true" className="menu-icon size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line className="menu-top" x1="4" y1="8" x2="20" y2="8" />
          <line className="menu-bottom" x1="4" y1="16" x2="20" y2="16" />
        </svg>
      </button>
      <div
        id={panelId}
        data-open={open || undefined}
        inert={!open}
        className="menu-panel absolute inset-x-0 top-full border-b border-rule bg-bg px-5 pb-10 pt-4"
      >
        <nav aria-label="Mobile">
          <NavLinks orientation="column" onNavigate={() => setOpen(false)} />
        </nav>
      </div>
      {/* The rule under the header: grows out from the centre as the menu opens, shrinks back as it closes. */}
      <span aria-hidden="true" data-open={open || undefined} className="menu-rule absolute inset-x-0 top-full h-px bg-rule" />
    </div>
  );
}
