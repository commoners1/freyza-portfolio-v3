/** Measuring the home thread (thread.tsx) in plain maths, without asking the browser point by point. */

export type Pt = [number, number];
/** A cubic Bézier segment: two control points and its end (it starts where the last one ended). */
export type Seg = [Pt, Pt, Pt];
/** Roughly one chord per this many px of curve: fine enough to place the line's end, still only a few hundred steps. */
const STEP_PX = 16;

/** Walk the segments in small chords: total length, the length of the first `heroSegs`, and (length, y) samples after them. */
export function walk(start: Pt, segs: Seg[], heroSegs: number) {
  let total = 0;
  let heroLen = 0;
  let [x, y] = start;
  const samples: Pt[] = [];
  segs.forEach(([c1, c2, e], i) => {
    const [x0, y0] = [x, y];
    // The control polygon is never shorter than the curve, so this gives at least one step per STEP_PX.
    const hull = Math.hypot(c1[0] - x0, c1[1] - y0) + Math.hypot(c2[0] - c1[0], c2[1] - c1[1]) + Math.hypot(e[0] - c2[0], e[1] - c2[1]);
    const steps = Math.max(8, Math.ceil(hull / STEP_PX));
    for (let k = 1; k <= steps; k++) {
      const t = k / steps;
      const u = 1 - t;
      const nx = u * u * u * x0 + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * e[0];
      const ny = u * u * u * y0 + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * e[1];
      total += Math.hypot(nx - x, ny - y);
      x = nx;
      y = ny;
      if (i >= heroSegs) samples.push([total, y]);
    }
    if (i === heroSegs - 1) heroLen = total;
  });
  return { total, heroLen, samples };
}
