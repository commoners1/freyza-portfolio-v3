/**
 * Harmonic relationships: Lissajous curves.
 * x = A·sin(a·t + phase), y = B·sin(b·t), t from 0 to 2π.
 */
export type Ratio = { a: number; b: number; interval: string };

/** Frequency ratios and the just-intonation interval each one sounds as. */
export const RATIOS: Ratio[] = [
  { a: 1, b: 1, interval: "Unison" },
  { a: 2, b: 1, interval: "Octave" },
  { a: 3, b: 2, interval: "Perfect fifth" },
  { a: 4, b: 3, interval: "Perfect fourth" },
  { a: 5, b: 4, interval: "Major third" },
];

/**
 * Default 3:2. The spec suggests 45° for phase, but with the phase on x a 3:2
 * curve at exactly 45° folds onto itself (b·φ = 90°) and draws an open arc,
 * which reads as broken. 90° shows the closed figure; 45° stays one drag away.
 */
export const DEFAULTS = { ratio: 2, phase: 90 } as const;

/**
 * True when the curve retraces itself instead of closing into a loop. That
 * happens when it is symmetric under t → c − t, which works out to
 * φ ≡ 90° − 90°·a·(2k + 1)/b (mod 180°) for some integer k.
 */
export function isFolded(r: Pick<Ratio, "a" | "b">, phaseDeg: number): boolean {
  for (let k = 0; k < 2 * r.b; k++) {
    const target = 90 - (90 * r.a * (2 * k + 1)) / r.b;
    const diff = (((phaseDeg - target) % 180) + 180) % 180;
    if (diff < 1e-9 || 180 - diff < 1e-9) return true;
  }
  return false;
}

export type CurveOptions = { a: number; b: number; phaseDeg: number; size?: number; samples?: number };

const round = (n: number) => Math.round(n * 100) / 100;

/** Points of the curve in a size×size box (amplitude 42% of the box, centred). */
export function lissajousPoints({ a, b, phaseDeg, size = 400, samples = 600 }: CurveOptions): [number, number][] {
  const c = size / 2;
  const amp = size * 0.42;
  const phase = (phaseDeg * Math.PI) / 180;
  const pts: [number, number][] = [];
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    // SVG y grows downwards, so flip y to keep the maths' orientation.
    pts.push([round(c + amp * Math.sin(a * t + phase)), round(c - amp * Math.sin(b * t))]);
  }
  return pts;
}

export function lissajousPath(opts: CurveOptions): string {
  return lissajousPoints(opts)
    .map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`)
    .join("");
}

/** Two tones whose frequencies stand in the ratio a:b. Base A2 = 110 Hz. */
export function toneFrequencies(r: Pick<Ratio, "a" | "b">, base = 110): [number, number] {
  return [base * r.a, base * r.b];
}
