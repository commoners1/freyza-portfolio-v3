/**
 * Order within chaos: a deterministic, seeded point cloud that
 * interpolates into an ordered figure. Pure functions, so server and client
 * render the same numbers (no hydration mismatch) and tests can pin endpoints.
 */
export type Point = { x: number; y: number };

/** mulberry32: tiny, fast, deterministic PRNG. Same seed, same sequence. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (n: number) => Math.round(n * 100) / 100;

export type Figure = { start: Point[]; target: Point[]; links: [number, number][]; size: number };

/**
 * n points scattered across a size×size box, each with a target on a circle.
 * Links join every point to the one `step` places ahead, which on the circle
 * draws a star polygon: hidden in the scatter, obvious once ordered.
 */
export function buildFigure({ n = 30, seed = 1729, size = 400, step = 11 } = {}): Figure {
  const rand = mulberry32(seed);
  const c = size / 2;
  const r = size * 0.4;
  const margin = size * 0.06;
  const start: Point[] = [];
  const target: Point[] = [];
  for (let i = 0; i < n; i++) {
    start.push({ x: round(margin + rand() * (size - 2 * margin)), y: round(margin + rand() * (size - 2 * margin)) });
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    target.push({ x: round(c + r * Math.cos(a)), y: round(c + r * Math.sin(a)) });
  }
  const links: [number, number][] = start.map((_, i) => [i, (i + step) % n]);
  return { start, target, links, size };
}

/** position = start + (target - start) * t, with t = coherence / 100 clamped to [0, 1]. */
export function positionsAt(figure: Figure, coherence: number): Point[] {
  const t = Math.min(1, Math.max(0, coherence / 100));
  return figure.start.map((s, i) => ({
    x: round(s.x + (figure.target[i].x - s.x) * t),
    y: round(s.y + (figure.target[i].y - s.y) * t),
  }));
}

/** The text that describes the current state. */
export function describeCoherence(coherence: number): string {
  if (coherence < 34) return "Not everything is immediately apparent.";
  if (coherence < 67) return "The relationships begin to emerge.";
  return "The pattern was there all along.";
}
