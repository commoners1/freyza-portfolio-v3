"use client";

import { useEffect, useState } from "react";

/**
 * Live page vitals in the header: the Largest Contentful Paint and the
 * bytes transferred for this visit, measured in the visitor's own browser.
 * Real numbers or a dash, never a made-up figure.
 */
export function Vitals() {
  const [lcp, setLcp] = useState("—");
  const [wire, setWire] = useState("—");

  useEffect(() => {
    let observer: PerformanceObserver | undefined;
    try {
      observer = new PerformanceObserver((list) => {
        const last = list.getEntries().at(-1);
        if (last) setLcp(`${Math.round(last.startTime)}ms`);
      });
      observer.observe({ type: "largest-contentful-paint", buffered: true });
    } catch {
      // Not supported (e.g. Safari before 17); keep the dash.
    }
    const measure = () => {
      const entries = [
        ...performance.getEntriesByType("navigation"),
        ...performance.getEntriesByType("resource"),
      ] as PerformanceResourceTiming[];
      const kb = entries.reduce((sum, e) => sum + (e.transferSize || 0), 0) / 1024;
      if (kb > 0) setWire(`${Math.round(kb)}kB`);
    };
    const timer = window.setTimeout(() => {
      if (document.readyState === "complete") measure();
      else window.addEventListener("load", measure, { once: true });
    }, 0);
    return () => {
      observer?.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener("load", measure);
    };
  }, []);

  return (
    <p className="hidden items-center gap-3 font-mono text-xs text-muted xl:flex">
      <span>
        <abbr title="Largest Contentful Paint, measured in your browser on this visit" className="no-underline">
          LCP
        </abbr>{" "}
        <b className="font-medium text-ink">{lcp}</b>
      </span>
      <span>
        <abbr title="Bytes transferred on this visit" className="no-underline">
          WIRE
        </abbr>{" "}
        <b className="font-medium text-ink">{wire}</b>
      </span>
    </p>
  );
}
