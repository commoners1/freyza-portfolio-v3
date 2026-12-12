/**
 * The character kit: flat fills, one ink outline, no shading.
 * Limbs are outlined "noodles" (a thick ink stroke under a thinner white
 * one); the eyes do the acting. Attitude is chill, not cute: half-lidded
 * eyes, a smirk, shades and headphones. Colours are fixed brand inks, not
 * theme tokens, because the character always sits on a light sticker card.
 */
export const INK = "#0F0F0F";
export const PAPER = "#FFFFFF";
export const LIME = "#C7FF2E";
export const COAL = "#2E2E2E";

const round = { strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function Noodle({ d, w = 8, fill = PAPER }: { d: string; w?: number; fill?: string }) {
  return (
    <>
      <path d={d} fill="none" stroke={INK} strokeWidth={w + 6} {...round} />
      <path d={d} fill="none" stroke={fill} strokeWidth={w} {...round} />
    </>
  );
}

export function Hand({ x, y, r = 6.5 }: { x: number; y: number; r?: number }) {
  return <circle cx={x} cy={y} r={r} fill={PAPER} stroke={INK} strokeWidth={3.5} />;
}

export function Shoe({ x, y, dir = 1 }: { x: number; y: number; dir?: 1 | -1 }) {
  return (
    <path
      d={`M${x - 10 * dir} ${y} c0 -8 ${6 * dir} -10 ${12 * dir} -10 s${12 * dir} 4 ${12 * dir} 10 z`}
      fill={INK}
      stroke={INK}
      strokeWidth={2}
      strokeLinejoin="round"
    />
  );
}

/** A small four-point sparkle. */
export function Sparkle({ x, y, r, className }: { x: number; y: number; r: number; className?: string }) {
  return (
    <path
      className={className}
      d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`}
      fill={PAPER}
      stroke={INK}
      strokeWidth={3}
      strokeLinejoin="round"
    />
  );
}

export function Note({ x, y, className = "t-note" }: { x: number; y: number; className?: string }) {
  return (
    <g className={className}>
      <ellipse cx={x} cy={y} rx={5} ry={4} fill={INK} transform={`rotate(-20 ${x} ${y})`} />
      <path d={`M${x + 4} ${y}V${y - 16}q6 2 8 8`} fill="none" stroke={INK} strokeWidth={2.5} {...round} />
    </g>
  );
}

export type Eyes = "chill" | "closed" | "shades" | "glasses" | "up" | "squint";
export type Mouth = "smirk" | "smile" | "flat" | "whistle";

type HeadProps = {
  cx: number;
  cy: number;
  r: number;
  eyes?: Eyes;
  mouth?: Mouth;
  /** Horizontal gaze offset in px (positive looks right). */
  look?: number;
  headphones?: boolean;
  cap?: boolean;
  /** Hide the right eye (something covers it, e.g. a lens). */
  noRightEye?: boolean;
};

export function Head({
  cx,
  cy,
  r,
  eyes = "chill",
  mouth = "smirk",
  look = 0,
  headphones = false,
  cap = false,
  noRightEye = false,
}: HeadProps) {
  const sw = Math.max(3, r * 0.13);
  const dy = eyes === "up" ? -r * 0.12 : 0;
  const ey = cy - r * 0.04 + dy;
  const L = cx - r * 0.33 + look;
  const R = cx + r * 0.33 + look;
  const rx = r * 0.15;
  const ry = r * 0.21;
  const stroke = { fill: "none", stroke: INK, strokeWidth: sw, ...round };

  // Half-lidded eye: the lower half of an oval under a flat, slightly tilted lid.
  const chill = (x: number, tilt: number) => (
    <g className="t-blink">
      <path d={`M${x - rx} ${ey}A${rx} ${ry} 0 0 0 ${x + rx} ${ey}Z`} fill={INK} />
      <path d={`M${x - rx * 1.4} ${ey + tilt}L${x + rx * 1.4} ${ey - tilt}`} {...stroke} strokeWidth={sw * 0.85} />
      <circle cx={x - rx * 0.3} cy={ey + ry * 0.42} r={r * 0.045} fill={PAPER} />
    </g>
  );
  const closed = (x: number) => <path d={`M${x - rx} ${ey}q${rx} ${ry * 0.7} ${rx * 2} 0`} {...stroke} />;
  const eyeFor = (x: number, tilt: number) => (eyes === "closed" ? closed(x) : chill(x, tilt));

  const mx = cx + look * 0.8;
  const my = cy + r * 0.42;

  return (
    <g>
      {headphones ? (
        <path
          d={`M${cx - r * 1.02} ${cy + r * 0.05}A${r * 1.08} ${r * 1.08} 0 0 1 ${cx + r * 1.02} ${cy + r * 0.05}`}
          fill="none"
          stroke={INK}
          strokeWidth={sw * 1.5}
          strokeLinecap="round"
        />
      ) : null}
      <circle cx={cx} cy={cy} r={r} fill={PAPER} stroke={INK} strokeWidth={sw + 0.6} />
      {cap ? (
        <g>
          <path
            d={`M${cx - r * 0.98} ${cy - r * 0.22}Q${cx - r * 0.95} ${cy - r * 1.12} ${cx} ${cy - r * 1.1}Q${cx + r * 0.95} ${cy - r * 1.12} ${cx + r * 0.98} ${cy - r * 0.22}Z`}
            fill={LIME}
            stroke={INK}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path
            d={`M${cx + r * 0.5} ${cy - r * 0.3}L${cx + r * 1.55} ${cy - r * 0.16}Q${cx + r * 1.6} ${cy - r * 0.02} ${cx + r * 1.4} ${cy - r * 0.02}L${cx + r * 0.6} ${cy - r * 0.08}Z`}
            fill={INK}
            stroke={INK}
            strokeWidth={sw * 0.7}
            strokeLinejoin="round"
          />
        </g>
      ) : null}

      {eyes === "shades" ? (
        <g>
          {[L, R].map((x) => (
            <path
              key={x}
              d={`M${x - r * 0.27} ${ey - r * 0.13}H${x + r * 0.27}L${x + r * 0.22} ${ey + r * 0.13}Q${x} ${ey + r * 0.21} ${x - r * 0.22} ${ey + r * 0.13}Z`}
              fill={INK}
              stroke={INK}
              strokeWidth={sw * 0.6}
              strokeLinejoin="round"
            />
          ))}
          <path d={`M${L + r * 0.27} ${ey - r * 0.08}H${R - r * 0.27}`} {...stroke} strokeWidth={sw * 0.8} />
          <path d={`M${L - r * 0.16} ${ey - r * 0.06}l${r * 0.12} ${r * 0.12}`} stroke={PAPER} strokeWidth={sw * 0.55} strokeLinecap="round" />
        </g>
      ) : eyes === "squint" ? (
        <g>
          {chill(L, 0.5)}
          {noRightEye ? null : <path d={`M${R - rx * 1.2} ${ey}H${R + rx * 1.2}`} {...stroke} />}
        </g>
      ) : (
        <g>
          {eyeFor(L, 0.8)}
          {noRightEye ? null : eyeFor(R, -0.8)}
          {eyes === "glasses" ? (
            <g fill="none" stroke={INK} strokeWidth={sw * 0.8}>
              <circle cx={L} cy={ey + r * 0.02} r={r * 0.26} />
              <circle cx={R} cy={ey + r * 0.02} r={r * 0.26} />
              <path d={`M${L + r * 0.26} ${ey}H${R - r * 0.26}`} />
            </g>
          ) : null}
          {eyes === "up" ? (
            <path d={`M${R - r * 0.16} ${ey - r * 0.34}q${r * 0.16} ${-r * 0.12} ${r * 0.32} ${-r * 0.02}`} {...stroke} />
          ) : null}
        </g>
      )}

      {mouth === "smirk" ? <path d={`M${mx - r * 0.18} ${my + r * 0.02}q${r * 0.2} ${r * 0.08} ${r * 0.34} ${-r * 0.12}`} {...stroke} /> : null}
      {mouth === "smile" ? <path d={`M${mx - r * 0.2} ${my - r * 0.04}q${r * 0.2} ${r * 0.18} ${r * 0.4} 0`} {...stroke} /> : null}
      {mouth === "flat" ? <path d={`M${mx - r * 0.12} ${my}l${r * 0.24} ${-r * 0.03}`} {...stroke} /> : null}
      {mouth === "whistle" ? <ellipse cx={mx + r * 0.05} cy={my} rx={r * 0.07} ry={r * 0.09} fill={INK} /> : null}

      {headphones ? (
        <g>
          <rect x={cx - r * 1.22} y={cy - r * 0.32} width={r * 0.36} height={r * 0.66} rx={r * 0.14} fill={LIME} stroke={INK} strokeWidth={sw * 0.9} />
          <rect x={cx + r * 0.86} y={cy - r * 0.32} width={r * 0.36} height={r * 0.66} rx={r * 0.14} fill={LIME} stroke={INK} strokeWidth={sw * 0.9} />
        </g>
      ) : null}
    </g>
  );
}

/** Starburst sticker outline as a polygon `points` string. */
export function burstPoints(n: number, outer: number, inner: number, c: number): string {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI * i) / n;
    pts.push(`${(c + r * Math.cos(a)).toFixed(1)},${(c + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}
