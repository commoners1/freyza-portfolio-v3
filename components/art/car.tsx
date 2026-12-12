import { COAL, Hand, Head, INK, LIME, Noodle, PAPER } from "./toon";

/** Shades on, one arm over the door: the journey car. Wheels are spun by scroll. */
export function Car({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 190"
      role="img"
      aria-label="Freyza's stickman in sunglasses, cruising in a lime convertible with one arm over the door"
      className={className}
    >
      <g data-car-speed stroke="currentColor" strokeWidth={4} strokeLinecap="round" opacity={0}>
        <path d="M-40 112H4" />
        <path d="M-70 132H-6" />
        <path d="M-30 150H10" />
      </g>
      <g className="t-rumble">
        <Noodle d="M178 122V92" w={9} />
        <Head cx={176} cy={66} r={22} eyes="shades" look={4} />
        <path d="M36 110L28 94H66L64 108" fill={PAPER} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path
          d="M28 140Q26 116 52 110L150 104H238Q300 102 350 110Q392 116 396 136V150Q396 158 388 158H36Q28 158 28 150Z"
          fill={LIME}
          stroke={INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <path d="M40 126H386" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <path d="M150 110V152" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        <circle cx={254} cy={140} r={14} fill={PAPER} stroke={INK} strokeWidth={3} />
        <text x={254} y={146} textAnchor="middle" fontSize={15} fill={INK} style={{ fontFamily: "var(--font-anton), Impact, sans-serif" }}>
          07
        </text>
        <ellipse cx={386} cy={134} rx={6} ry={5} fill={PAPER} stroke={INK} strokeWidth={3} />
        <polygon points="226,105 212,78 220,75 238,104" fill={PAPER} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <ellipse cx={206} cy={98} rx={4} ry={10} fill={PAPER} stroke={INK} strokeWidth={4} transform="rotate(-20 206 98)" />
        <Noodle d="M180 100Q194 114 204 100" w={6} />
        <Hand x={204} y={99} r={5.5} />
        <Noodle d="M172 98Q148 92 138 108" w={6} />
        <Hand x={137} y={110} r={5.5} />
      </g>
      {[112, 320].map((x) => (
        <g key={x} data-car-wheel>
          <circle cx={x} cy={158} r={26} fill={COAL} stroke={INK} strokeWidth={4.5} />
          <g stroke={PAPER} strokeWidth={4} strokeLinecap="round">
            <path d={`M${x} 158V138`} />
            <path d={`M${x} 158L${x + 17} 168`} />
            <path d={`M${x} 158L${x - 17} 168`} />
          </g>
          <circle cx={x} cy={158} r={8} fill={PAPER} stroke={INK} strokeWidth={3} />
        </g>
      ))}
    </svg>
  );
}
