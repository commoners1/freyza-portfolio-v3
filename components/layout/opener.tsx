"use client";

import { useEffect, useRef } from "react";
import { Car } from "@/components/art/car";
import { WAVE_D } from "@/components/layout/tone";
import { followViewport } from "@/components/layout/viewport-frame";
import { LIFTING_EVENT, OPENED_EVENT, OPENED_KEY } from "@/lib/theme/script";

const MIN_MS = 900;
const MAX_MS = 2200;
const LEAVE_MS = 750;
/** The loader is gone by this long after first paint, whatever happens; globals.css mirrors it (opener-fallback). */
const CAP_MS = 3200;
/** Script this late (after first paint) would make the loader overrun the cap: skip it instead. */
const LATE_MS = 1200;

/** Time since the page first painted, the moment the loader appeared. */
function sinceFirstPaint(): number {
  const paint = performance.getEntriesByName("first-contentful-paint")[0] ?? performance.getEntriesByName("first-paint")[0];
  return performance.now() - (paint?.startTime ?? 0);
}

/** Wait for the page's fonts and the load event, but never longer than `max` ms. */
function pageReady(max: number): Promise<void> {
  const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise<void>((r) => window.addEventListener("load", () => r(), { once: true }));
  const fonts = document.fonts?.ready.then(() => undefined) ?? Promise.resolve();
  return Promise.race([Promise.all([loaded, fonts]).then(() => undefined), new Promise<void>((r) => window.setTimeout(r, max))]);
}

/**
 * The opening loader: on the first page of a
 * visit, a black screen counts to 100 while the car drives along a lime
 * line, then lifts away on a wave. It is server-rendered and shown by the
 * `is-opening` class the head script sets before first paint, so the page
 * never flashes first. Skipped for the rest of the visit, under reduced
 * motion, without script, and on slow connections or low-memory phones
 * (head script). It never outlasts CAP_MS after first paint: if script
 * arrives late it steps aside at once, and a CSS fallback hides it if
 * script stalls.
 */
export function Opener() {
  const frameRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const root = rootRef.current;
    if (!root || !html.classList.contains("is-opening")) return;

    const markOpened = () => {
      try {
        sessionStorage.setItem(OPENED_KEY, "1");
      } catch {
        // Storage can be unavailable (private mode); the loader just plays again next page.
      }
    };
    const since = sinceFirstPaint();
    if (since > LATE_MS) {
      // A slow start: the visitor has waited enough. Step aside without the show.
      markOpened();
      window.dispatchEvent(new Event(LIFTING_EVENT));
      html.classList.remove("is-opening");
      window.dispatchEvent(new Event(OPENED_EVENT));
      return;
    }

    // Keep the loader over the viewport (and under iOS Safari's toolbar) until it has gone.
    const unfollow = followViewport(frameRef.current);
    window.addEventListener(OPENED_EVENT, unfollow, { once: true });

    const start = performance.now();
    let ready = false;
    let raf = 0;
    let done = false;
    // Leave room for the run to 100 and the lift, so the whole show ends inside the cap.
    void pageReady(Math.min(MAX_MS, CAP_MS - since - LEAVE_MS - 400)).then(() => (ready = true));

    const finish = () => {
      if (done) return;
      done = true;
      root.classList.add("is-leaving");
      markOpened();
      window.dispatchEvent(new Event(LIFTING_EVENT));
      window.setTimeout(() => {
        html.classList.remove("is-opening");
        window.dispatchEvent(new Event(OPENED_EVENT));
      }, LEAVE_MS);
    };

    // Ease towards 90% while waiting, then run to 100% once the page is ready.
    let shown = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      const target = ready && elapsed >= MIN_MS ? 100 : Math.min(90, (elapsed / MIN_MS) * 90);
      shown += (target - shown) * 0.18;
      if (target === 100 && 100 - shown < 0.6) shown = 100;
      const value = Math.round(shown);
      if (countRef.current) countRef.current.textContent = String(value).padStart(3, "0");
      root.style.setProperty("--progress", String(shown / 100));
      if (value >= 100) {
        finish();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      unfollow();
      window.removeEventListener(OPENED_EVENT, unfollow);
    };
  }, []);

  return (
    <div ref={frameRef} aria-hidden="true" className="opener-frame">
      <div ref={rootRef} className="opener" data-theme="dark">
        <div className="container-page flex h-full flex-col justify-end pb-[clamp(3rem,10vh,6rem)]">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Observe. Connect. Create.</p>
          <div className="opener-road">
            <div className="opener-car-track">
              <div className="opener-car">
                <Car className="block w-full" />
              </div>
            </div>
            <div className="opener-line" />
          </div>
          <p className="display mt-6 text-[clamp(5rem,18vw,15rem)] tabular-nums">
            {/* Fixed width: the digits change, the % stays put (no layout shift). */}
            <span ref={countRef} className="inline-block w-[1.62em] text-right">
              000
            </span>
            <span className="text-lime">%</span>
          </p>
        </div>
        <svg className="opener-wave" viewBox="0 0 1440 40" preserveAspectRatio="none" focusable="false">
          <path d={WAVE_D} />
        </svg>
      </div>
    </div>
  );
}
