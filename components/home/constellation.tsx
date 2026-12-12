"use client";

import { useEffect, useId, useReducer, useRef, useState } from "react";
import { InterestPose } from "@/components/art/interest-poses";
import type { Interest, InterestId } from "@/content/interests";

/** Node positions around the centre, in % of the square stage (desktop). */
function nodePosition(i: number, n: number, radius = 41) {
  const angle = (-90 + (360 / n) * i) * (Math.PI / 180);
  return { x: 50 + radius * Math.cos(angle), y: 50 + radius * Math.sin(angle) };
}

/**
 * Personal constellation, drawn as a wired node map: six real
 * buttons with aria-pressed, wired to the character card with right-angle
 * traces; the selected trace lights up and the stickman changes pose. Works
 * by keyboard (Tab + Enter/Space) and touch. On small screens it is one
 * centred pill that slides to the next topic, always forward: after the last
 * one it slides on to the first again (a copy of it waits at the end of the
 * track, then the track snaps back unseen). Arrows or a swipe move it.
 *
 * It also tours the topics on its own, one every TOUR_MS: only on screen,
 * with the tab visible, motion allowed and nothing hovered or focused in it.
 * Picking a topic ends the tour; the Pause button stops it (WCAG 2.2.2).
 * While touring, the panel is not announced, so screen readers are not
 * interrupted every few seconds.
 */
export const TOUR_MS = 4000;
/** Matches the track's duration-500 class. */
const SLIDE_MS = 500;

/**
 * Which topic is shown and where the small-screen track sits. Slot `len` is
 * the copy of the first topic at the end of the track; `instant` moves the
 * track without a slide, and `then` is the slot to slide to right after.
 */
type View = { i: number; slot: number; instant: boolean; then: number | null };
type Move = { type: "next" | "prev" | "settle" | "snap"; len: number } | { type: "to"; i: number; len: number };

function move(v: View, a: Move): View {
  const { len } = a;
  switch (a.type) {
    case "next": {
      const i = (v.i + 1) % len;
      // Still on the copy of the first: hop to the real one, then slide on.
      if (v.slot === len) return { i, slot: 0, instant: true, then: i };
      return { i, slot: i === 0 ? len : i, instant: false, then: null };
    }
    case "prev": {
      const i = (v.i - 1 + len) % len;
      // On the first: hop to its copy at the end, then slide back to the last.
      if (v.slot === 0) return { i, slot: len, instant: true, then: i };
      return { i, slot: i, instant: false, then: null };
    }
    case "to":
      return { i: a.i, slot: a.i, instant: false, then: null };
    case "snap":
      return v.slot === len ? { ...v, slot: 0, instant: true, then: null } : v;
    case "settle":
      return v.then === null ? { ...v, instant: false } : { ...v, slot: v.then, instant: false, then: null };
  }
}

export function Constellation({ items }: { items: Interest[] }) {
  const len = items.length;
  const [view, go] = useReducer(move, { i: 0, slot: 0, instant: false, then: null });
  const current = items[view.i] ?? items[0];
  const selected: InterestId = current.id;
  const swipeX = useRef<number | null>(null);
  const panelId = `${useId()}-panel`;
  const rootRef = useRef<HTMLDivElement>(null);
  // touring: the tour is on (until the visitor picks or pauses); canTour: motion is allowed here.
  const [touring, setTouring] = useState(true);
  const [canTour, setCanTour] = useState(false);
  const [held, setHeld] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const mq = matchMedia("(prefers-reduced-motion: no-preference)");
    const sync = () => setCanTour(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver !== "function") return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(el);
    const vis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  const running = touring && canTour && !held && onScreen && tabVisible;
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => go({ type: "next", len }), TOUR_MS);
    return () => clearInterval(t);
  }, [running, len]);

  // After a hop without a slide, let the browser paint it, then slide again.
  useEffect(() => {
    if (!view.instant) return;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => go({ type: "settle", len }));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [view, len]);

  // On the copy of the first: snap back to the real one once the slide is over.
  // transitionend does that at once; this covers slides that never ran (a tap
  // before the last one started, or reduced motion).
  useEffect(() => {
    if (view.slot !== len || view.instant) return;
    const t = setTimeout(() => go({ type: "snap", len }), SLIDE_MS + 200);
    return () => clearTimeout(t);
  }, [view, len]);

  const pick = (id: InterestId) => {
    setTouring(false);
    go({ type: "to", i: Math.max(0, items.findIndex((i) => i.id === id)), len });
  };
  const step = (type: "next" | "prev") => {
    setTouring(false);
    go({ type, len });
  };
  const tourOn = touring && canTour;

  const pose = (
    <div className="sticker aspect-[200/220] bg-white">
      <svg viewBox="0 0 200 220" role="img" aria-label={`Freyza's stickman: ${current.label.toLowerCase()} pose`} className="block size-full p-[6%]">
        <g key={selected} className="t-pose-in">
          <InterestPose id={selected} />
        </g>
      </svg>
    </div>
  );

  return (
    <div
      ref={rootRef}
      className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
      }}
    >
      <div className="relative mx-auto w-full max-w-[36rem] lg:col-span-7">
        {/* desktop: wired map */}
        <div className="relative hidden aspect-square md:block">
          <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 size-full" fill="none">
            {items.map((item, i) => {
              const p = nodePosition(i, items.length);
              return <path key={item.id} d={`M50 50V${p.y}H${p.x}`} stroke="var(--muted)" strokeOpacity={0.45} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />;
            })}
            {items.map((item, i) => {
              if (item.id !== selected) return null;
              const p = nodePosition(i, items.length);
              const d = `M50 50V${p.y}H${p.x}`;
              return (
                <g key={`${item.id}-on`} strokeLinecap="round" strokeLinejoin="round">
                  <path d={d} stroke="#0F0F0F" strokeWidth={8} vectorEffect="non-scaling-stroke" />
                  <path d={d} stroke="#C7FF2E" strokeWidth={4} vectorEffect="non-scaling-stroke" />
                </g>
              );
            })}
          </svg>
          <div className="absolute left-1/2 top-1/2 w-[44%] -translate-x-1/2 -translate-y-1/2">{pose}</div>
          <div role="group" aria-label="Interests">
            <ul>
              {items.map((item, i) => {
                const p = nodePosition(i, items.length);
                return (
                  <li key={item.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
                    <NodeButton item={item} active={item.id === selected} panelId={panelId} onSelect={pick} />
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* small screens: one pill that slides forward, then the card */}
        <div className="md:hidden">
          <div className="flex items-center justify-center gap-1.5">
            <ArrowButton label="Previous interest" controls={panelId} onClick={() => step("prev")} back />
            <div
              data-slider
              aria-hidden="true"
              className="w-40 shrink-0 touch-pan-y select-none overflow-hidden"
              onPointerDown={(e) => {
                swipeX.current = e.clientX;
              }}
              onPointerUp={(e) => {
                const from = swipeX.current;
                swipeX.current = null;
                if (from === null || Math.abs(e.clientX - from) < 30) return;
                step(e.clientX < from ? "next" : "prev");
              }}
              onPointerCancel={() => {
                swipeX.current = null;
              }}
            >
              <ul
                data-track
                className={`flex ${view.instant ? "" : "transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"}`}
                style={{ transform: `translateX(${-view.slot * 100}%)` }}
                onTransitionEnd={(e) => {
                  if (e.target === e.currentTarget) go({ type: "snap", len });
                }}
              >
                {[...items, items[0]].map((item, k) => (
                  <li key={k} className="flex w-full shrink-0 px-0.5">
                    <span className="inline-flex min-h-11 w-full items-center justify-center whitespace-nowrap rounded-full border-2 border-black bg-fill px-5 py-2 font-mono text-xs uppercase tracking-[0.12em] text-on-fill">
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <ArrowButton label="Next interest" controls={panelId} onClick={() => step("next")} />
          </div>
          <div className="mx-auto mt-8 w-[70%] max-w-[16rem]">{pose}</div>
        </div>
      </div>

      <div className="lg:col-span-5">
        <div id={panelId} aria-live={tourOn ? "off" : "polite"}>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted">{current.line}</p>
          <h3 className="display mt-3 text-[clamp(2.75rem,6vw,4.5rem)]">{current.label}</h3>
          <p className="mt-4 max-w-md text-lg">{current.body}</p>
        </div>
        {canTour ? (
          <button
            type="button"
            onClick={() => setTouring((t) => !t)}
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-rule px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-muted transition-colors hover:border-ink hover:text-ink"
          >
            <span aria-hidden="true">{touring ? "❚❚" : "▶"}</span>
            {touring ? "Pause the tour" : "Play the tour"}
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** Arrow in the site's outline style: a black-edged pill with a drawn line arrow. */
function ArrowButton({ label, controls, onClick, back }: { label: string; controls: string; onClick: () => void; back?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-controls={controls}
      onClick={onClick}
      className={`grid h-11 w-14 shrink-0 place-items-center rounded-full border-2 border-black bg-bg text-ink transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.3,1.6,0.5,1)] hover:-translate-y-0.5 hover:bg-fill hover:text-on-fill active:translate-y-0 active:scale-95 ${back ? "hover:rotate-[2deg]" : "hover:-rotate-[2deg]"}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className={`size-5 ${back ? "-scale-x-100" : ""}`} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12.5Q12 11.5 19 12M13.5 6.5L19.5 12L13.5 17.5" />
      </svg>
    </button>
  );
}

type NodeButtonProps = {
  item: Interest;
  active: boolean;
  panelId: string;
  onSelect: (id: InterestId) => void;
};

function NodeButton({ item, active, panelId, onSelect }: NodeButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-controls={panelId}
      onClick={() => onSelect(item.id)}
      className={[
        "inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] transition-colors",
        active ? "border-black bg-fill text-on-fill" : "border-rule bg-bg text-ink hover:border-ink",
      ].join(" ")}
    >
      {item.label}
    </button>
  );
}
