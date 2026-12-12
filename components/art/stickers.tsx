import { useId, type ReactNode } from "react";
import { Head, INK, LIME, PAPER, burstPoints, type Eyes, type Mouth } from "./toon";

const MONO = { fontFamily: "var(--font-geist-mono), monospace" } as const;

function Ring({ id, r, c, text, length, size, color }: { id: string; r: number; c: number; text: string; length: number; size: number; color: string }) {
  return (
    <>
      <defs>
        <path id={id} d={`M${c},${c} m-${r},0 a${r},${r} 0 1,1 ${r * 2},0 a${r},${r} 0 1,1 -${r * 2},0`} />
      </defs>
      <g className="t-spin" style={{ transformOrigin: `${c}px ${c}px` }}>
        <text fontSize={size} fontWeight={600} fill={color} style={MONO}>
          <textPath href={`#${id}`} textLength={length} lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </g>
    </>
  );
}

/** Round badge with rotating ring text and a cool face (hero). */
export function RoleBadge({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 140 140" aria-hidden="true" className={className}>
      <circle cx={70} cy={70} r={66} fill={PAPER} stroke={INK} strokeWidth={4} />
      <Ring id={`${id}-ring`} r={52} c={70} text="SOFTWARE ENGINEER ✦ CURIOUS MIND ✦ " length={324} size={10.5} color={INK} />
      <Head cx={70} cy={70} r={25} eyes="shades" />
    </svg>
  );
}

/** Starburst sticker; children are laid over it as HTML. */
export function Burst({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`relative aspect-square ${className ?? ""}`}>
      <svg viewBox="0 0 120 120" aria-hidden="true" className="t-spin block size-full">
        <polygon points={burstPoints(14, 58, 47, 60)} fill={LIME} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      </svg>
      <span className="display absolute inset-0 grid place-items-center text-center text-[clamp(0.8rem,1.6vw,1.45rem)] leading-[0.92] text-black">
        {children}
      </span>
    </div>
  );
}

export type FaceStickerProps = { label: string; bg: string; fg: string; eyes: Eyes; mouth: Mouth; className?: string };

/** Round sticker with ring text around a face (contact picker). */
export function FaceSticker({ label, bg, fg, eyes, mouth, className }: FaceStickerProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={className}>
      <circle cx={100} cy={100} r={94} fill={bg} stroke={INK} strokeWidth={4} />
      <Ring id={`${id}-ring`} r={74} c={100} text={label} length={462} size={15} color={fg} />
      <Head cx={100} cy={100} r={46} eyes={eyes} mouth={mouth} />
    </svg>
  );
}
