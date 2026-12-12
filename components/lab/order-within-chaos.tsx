"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { MOTION_OK, gsap } from "@/components/motion/gsap";
import { buildFigure, describeCoherence, positionsAt } from "@/lib/geometry/chaos";

type Props = { initial?: number; compact?: boolean };

/**
 * Drag the slider (or press Assemble) and thirty scattered points find
 * their places on a circle; the links between them turn out to be a star.
 * The slider is a native range input with a visible value; the description
 * is a polite live region. Reduced motion: Assemble jumps straight to 100.
 * Without JavaScript the figure renders at its initial state.
 */
export function OrderWithinChaos({ initial = 12, compact = false }: Props) {
  const figure = useMemo(() => buildFigure(), []);
  const [coherence, setCoherence] = useState(initial);
  const tween = useRef<ReturnType<typeof gsap.to> | null>(null);
  // Stop any running tween when the figure leaves the page.
  useEffect(() => () => void tween.current?.kill(), []);
  const id = useId();
  const points = positionsAt(figure, coherence);
  const t = coherence / 100;

  function set(value: number) {
    tween.current?.kill();
    setCoherence(value);
  }

  function animateTo(value: number) {
    tween.current?.kill();
    if (!window.matchMedia(MOTION_OK).matches) return setCoherence(value);
    const state = { v: coherence };
    tween.current = gsap.to(state, {
      v: value,
      duration: 1.6,
      ease: "power3.inOut",
      onUpdate: () => setCoherence(Math.round(state.v)),
    });
  }

  return (
    <figure className="grid items-center gap-8 lg:grid-cols-12">
      <div className={`sticker aspect-square w-full bg-white ${compact ? "max-w-[26rem]" : "max-w-[34rem]"} mx-auto lg:col-span-7`}>
        <svg
          viewBox={`0 0 ${figure.size} ${figure.size}`}
          role="img"
          aria-labelledby={`${id}-desc`}
          className="block size-full"
        >
          <g stroke="#0F0F0F" strokeLinecap="round" style={{ opacity: 0.12 + 0.88 * t * t }}>
            {figure.links.map(([a, b]) => (
              <line key={`${a}-${b}`} x1={points[a].x} y1={points[a].y} x2={points[b].x} y2={points[b].y} strokeWidth={1.5 + t} />
            ))}
          </g>
          <g>
            {points.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={i % 5 === 0 ? 7 : 5} fill={i % 5 === 0 ? "#C7FF2E" : "#FFFFFF"} stroke="#0F0F0F" strokeWidth={2.5} />
            ))}
          </g>
        </svg>
      </div>

      <div className="lg:col-span-5">
        <div className="flex items-end justify-between gap-4">
          <label htmlFor={`${id}-range`} className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
            Coherence (illustrative)
          </label>
          <output htmlFor={`${id}-range`} className="display shrink-0 text-[3.5rem] leading-[0.8] tabular-nums">
            {coherence}
          </output>
        </div>
        <input
          id={`${id}-range`}
          type="range"
          min={0}
          max={100}
          step={1}
          value={coherence}
          onChange={(e) => set(Number(e.target.value))}
          aria-valuetext={`${coherence} out of 100. ${describeCoherence(coherence)}`}
          className="chaos-range mt-4 w-full"
        />
        <figcaption id={`${id}-desc`} aria-live="polite" className="mt-6 text-[clamp(1.4rem,2.4vw,2rem)] font-semibold leading-tight">
          {describeCoherence(coherence)}
        </figcaption>
        <p className="mt-3 text-muted">
          Thirty points, scattered by a fixed seed. Each has a place on a circle, and each is tied to the point eleven steps ahead. In the scatter the ties look
          like noise; in order they draw a star. The number is a control for the picture, not a measurement of anything.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn btn-fill" onClick={() => animateTo(100)}>
            Assemble
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => animateTo(initial)}>
            Reset
          </button>
        </div>
      </div>
    </figure>
  );
}
