import { COAL, Hand, INK, LIME, Note, Noodle, PAPER } from "./toon";

/** Code lines on a screen: [x, y, width, colour]. */
type Line = [number, number, number, string];

const WIDE_LINES: Line[] = [
  [128, 72, 66, LIME],
  [136, 86, 44, PAPER],
  [136, 100, 84, LIME],
  [128, 114, 36, PAPER],
  [136, 128, 72, LIME],
  [128, 142, 30, PAPER],
];

const TALL_LINES: Line[] = [
  [300, 54, 28, PAPER],
  [300, 68, 18, LIME],
  [300, 82, 26, PAPER],
  [300, 96, 14, LIME],
  [300, 110, 24, PAPER],
  [300, 124, 20, LIME],
];

function Screen({ lines }: { lines: Line[] }) {
  return (
    <g>
      {lines.map(([x, y, w, fill]) => (
        <rect key={`${x}-${y}`} className="t-code" x={x} y={y} width={w} height={6} rx={3} fill={fill} />
      ))}
    </g>
  );
}

/** The back of the head: no face, headphones over the top and a cup on each side. */
function BackOfHead({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const sw = Math.max(3, r * 0.13);
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={PAPER} stroke={INK} strokeWidth={sw + 0.6} />
      <path
        d={`M${cx - r * 1.02} ${cy + r * 0.05}A${r * 1.08} ${r * 1.08} 0 0 1 ${cx + r * 1.02} ${cy + r * 0.05}`}
        fill="none"
        stroke={INK}
        strokeWidth={sw * 1.5}
        strokeLinecap="round"
      />
      <rect x={cx - r * 1.22} y={cy - r * 0.32} width={r * 0.36} height={r * 0.66} rx={r * 0.14} fill={LIME} stroke={INK} strokeWidth={sw * 0.9} />
      <rect x={cx + r * 0.86} y={cy - r * 0.32} width={r * 0.36} height={r * 0.66} rx={r * 0.14} fill={LIME} stroke={INK} strokeWidth={sw * 0.9} />
    </g>
  );
}

/**
 * Hero scene, seen from behind: headphones on, sitting with their back to
 * us, typing in front of a wide monitor and a vertical one, under a desk
 * lamp, with a coffee steaming on the desk. Meant to sit on a lime sticker
 * card.
 */
export function DeskScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 306"
      role="img"
      aria-label="Freyza's stickman seen from behind, headphones on, typing at a desk in front of a wide monitor and a vertical monitor, under a desk lamp"
      className={className}
    >
      <line x1={18} y1={280} x2={382} y2={280} stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <rect x={30} y={20} width={74} height={50} rx={8} fill={PAPER} stroke={INK} strokeWidth={4} />
      <text
        x={67}
        y={53}
        textAnchor="middle"
        fontWeight={600}
        fontSize={22}
        fill={INK}
        style={{ fontFamily: "var(--font-geist-mono), monospace" }}
      >
        {"{ }"}
      </text>

      {/* desk, front on */}
      <rect x={46} y={192} width={12} height={86} rx={4} fill={PAPER} stroke={INK} strokeWidth={4} />
      <rect x={342} y={192} width={12} height={86} rx={4} fill={PAPER} stroke={INK} strokeWidth={4} />
      <rect x={30} y={178} width={340} height={14} rx={7} fill={PAPER} stroke={INK} strokeWidth={4} />

      {/* wide monitor */}
      <rect x={186} y={156} width={16} height={18} fill={PAPER} stroke={INK} strokeWidth={4} />
      <rect x={162} y={172} width={64} height={8} rx={4} fill={PAPER} stroke={INK} strokeWidth={4} />
      <rect x={114} y={58} width={160} height={100} rx={8} fill={COAL} stroke={INK} strokeWidth={4} />
      <Screen lines={WIDE_LINES} />

      {/* vertical monitor */}
      <rect x={306} y={150} width={14} height={24} fill={PAPER} stroke={INK} strokeWidth={4} />
      <rect x={292} y={172} width={42} height={8} rx={4} fill={PAPER} stroke={INK} strokeWidth={4} />
      <rect x={288} y={40} width={50} height={112} rx={8} fill={COAL} stroke={INK} strokeWidth={4} />
      <Screen lines={TALL_LINES} />

      {/* lamp, at the left end of the desk */}
      <ellipse cx={44} cy={176} rx={18} ry={5} fill={INK} />
      <Noodle d="M44 172L34 126L66 102" w={5} />
      <path d="M94 108L64 92L54 110L82 132Z" fill={INK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={86} cy={124} r={6} fill={PAPER} stroke={INK} strokeWidth={3} />
      <g stroke={INK} strokeWidth={3.5} strokeLinecap="round">
        <path className="t-ray" d="M100 134L108 146" />
        <path className="t-ray" d="M90 140L93 154" />
        <path className="t-ray" d="M104 124L112 128" />
      </g>

      {/* coffee */}
      <rect x={346} y={152} width={18} height={24} rx={4} fill={PAPER} stroke={INK} strokeWidth={4} />
      <path d="M346 158q-8 0 -8 6q0 6 8 6" fill="none" stroke={INK} strokeWidth={4} />
      <path className="t-steam" d="M352 146q-4 -6 0 -12q4 -6 0 -12" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <path className="t-steam" d="M359 148q-4 -6 0 -12q4 -6 0 -12" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />

      {/* keyboard */}
      <rect x={150} y={168} width={92} height={10} rx={4} fill={PAPER} stroke={INK} strokeWidth={4} />

      {/* the stickman, back to us */}
      {/* arms first: they reach away from us, so the back covers where they join */}
      <g className="t-type-l">
        <Noodle d="M192 150Q160 156 166 170" w={7} />
        <Hand x={166} y={171} />
      </g>
      <g className="t-type-r">
        <Noodle d="M196 150Q228 156 222 170" w={7} />
        <Hand x={222} y={171} />
      </g>
      <Noodle d="M194 206V142" w={9} />
      <g className="t-nod">
        <BackOfHead cx={194} cy={116} r={26} />
      </g>

      {/* chair, its back to us: dark, so it never reads as part of the stickman; a lime stripe on the back */}
      <rect x={188} y={232} width={12} height={38} fill={COAL} stroke={INK} strokeWidth={4} />
      <path d="M170 272L218 272M194 270L182 276M194 270L206 276" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <circle cx={170} cy={275} r={4} fill={INK} />
      <circle cx={182} cy={277} r={4} fill={INK} />
      <circle cx={206} cy={277} r={4} fill={INK} />
      <circle cx={218} cy={275} r={4} fill={INK} />
      {/* lower legs, feet tucked back under the seat and lifted clear of the base, so the black
          shoes never merge into it. Closer to us than the base, so drawn over it and under the seat. */}
      <Noodle d="M176 230Q154 246 176 258" />
      <ellipse cx={179} cy={259} rx={8} ry={4.5} fill={INK} transform="rotate(-15 179 259)" />
      {/* the restless leg: bursts of quick taps, then a rest */}
      <g className="t-bounce">
        <Noodle d="M212 230Q234 246 212 258" />
        <ellipse cx={209} cy={259} rx={8} ry={4.5} fill={INK} transform="rotate(15 209 259)" />
      </g>
      <rect x={160} y={220} width={68} height={14} rx={7} fill={COAL} stroke={INK} strokeWidth={4} />
      <rect x={175} y={158} width={38} height={66} rx={12} fill={COAL} stroke={INK} strokeWidth={4} />
      <rect x={183} y={168} width={22} height={6} rx={3} fill={LIME} />

      <Note x={150} y={46} />
      <Note x={166} y={28} />
    </svg>
  );
}
