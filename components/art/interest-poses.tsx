import type { JSX } from "react";
import type { InterestId } from "@/content/interests";
import { COAL, Hand, Head, INK, LIME, Note, Noodle, PAPER, Shoe, Sparkle } from "./toon";

/*
 * Six chill poses for the constellation, drawn in a 200 × 220 box.
 * Weight on one leg, a hand in the pocket, and an attitude per topic.
 */

function Legs() {
  return (
    <>
      <Noodle d="M100 150Q94 178 88 204" />
      <Noodle d="M100 150Q114 176 122 202" />
      <Shoe x={82} y={210} dir={-1} />
      <Shoe x={128} y={208} />
    </>
  );
}

const Torso = () => <Noodle d="M100 150Q98 122 102 96" w={9} />;
/** Arm ending at the hip: hand in the pocket. */
const PocketArm = () => <Noodle d="M101 108Q80 124 88 148" w={7} />;

function Engineering() {
  return (
    <>
      <Legs />
      <Torso />
      <polygon points="114,128 124,88 180,88 172,128" fill={COAL} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={150} cy={108} r={7} fill={LIME} stroke={INK} strokeWidth={2.5} />
      <rect x={108} y={126} width={70} height={8} rx={4} fill={PAPER} stroke={INK} strokeWidth={3.5} />
      <Noodle d="M101 108Q108 146 132 134" w={7} />
      <Hand x={132} y={136} />
      <g className="t-tap">
        <Noodle d="M101 106Q130 112 160 124" w={7} />
        <Hand x={160} y={124} />
      </g>
      <Head cx={104} cy={64} r={28} mouth="flat" look={6} headphones />
    </>
  );
}

function Deduction() {
  return (
    <>
      <Legs />
      <Torso />
      <PocketArm />
      <Head cx={104} cy={64} r={28} noRightEye />
      <Noodle d="M101 108Q146 120 150 92" w={7} />
      <path d="M140 76L152 94" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <circle cx={126} cy={60} r={17} fill={PAPER} stroke={INK} strokeWidth={6} />
      <circle cx={126} cy={60} r={12.5} fill="none" stroke={LIME} strokeWidth={3} />
      <ellipse cx={127} cy={62} rx={5.5} ry={8.5} fill={INK} />
      <circle cx={125} cy={58} r={2} fill={PAPER} />
      <Hand x={151} y={94} />
    </>
  );
}

function HumanNature() {
  return (
    <>
      <Legs />
      <Torso />
      <PocketArm />
      <Head cx={104} cy={62} r={28} eyes="up" mouth="flat" look={3} />
      <Noodle d="M101 110Q140 128 122 94" w={7} />
      <Hand x={120} y={91} />
      <g className="t-float">
        <circle cx={142} cy={44} r={4} fill={PAPER} stroke={INK} strokeWidth={3} />
        <circle cx={152} cy={32} r={6} fill={PAPER} stroke={INK} strokeWidth={3} />
        <circle cx={170} cy={17} r={16} fill={PAPER} stroke={INK} strokeWidth={4} />
        <text x={170} y={26} textAnchor="middle" fontSize={24} fill={INK} style={{ fontFamily: "var(--font-anton), Impact, sans-serif" }}>
          ?
        </text>
      </g>
    </>
  );
}

function Music() {
  return (
    <>
      <Legs />
      <Torso />
      <ellipse cx={98} cy={140} rx={27} ry={19} transform="rotate(-38 98 140)" fill={LIME} stroke={INK} strokeWidth={4} />
      <circle cx={100} cy={138} r={5.5} fill={INK} />
      <Noodle d="M108 128L156 86" w={6} fill={COAL} />
      <rect x={152} y={74} width={14} height={12} rx={3} fill={INK} transform="rotate(-41 159 80)" />
      <Noodle d="M101 106Q132 100 146 94" w={7} />
      <Hand x={146} y={95} />
      <g className="t-strum">
        <Noodle d="M101 108Q76 128 96 140" w={7} />
        <Hand x={97} y={139} />
      </g>
      <Head cx={104} cy={64} r={28} eyes="closed" mouth="smile" />
      <Note x={150} y={40} />
      <Note x={166} y={22} />
    </>
  );
}

function Discovery() {
  return (
    <>
      <g stroke={INK} strokeWidth={4} strokeLinecap="round">
        <path d="M158 64L138 206" />
        <path d="M158 64L178 206" />
        <path d="M158 64L160 206" />
      </g>
      <Legs />
      <Torso />
      <PocketArm />
      <Head cx={100} cy={66} r={28} eyes="squint" mouth="flat" />
      <Noodle d="M120 58L186 26" w={14} fill={COAL} />
      <Noodle d="M101 108Q140 112 150 66" w={7} />
      <Hand x={150} y={64} />
      <g>
        <Sparkle x={36} y={40} r={9} className="t-twinkle" />
        <Sparkle x={182} y={110} r={8} className="t-twinkle" />
        <Sparkle x={40} y={120} r={7} className="t-twinkle" />
      </g>
    </>
  );
}

function Purpose() {
  return (
    <>
      <rect x={72} y={96} width={26} height={46} rx={9} fill={LIME} stroke={INK} strokeWidth={4} />
      <Legs />
      <Torso />
      <PocketArm />
      <Head cx={104} cy={64} r={28} cap />
      <Noodle d="M101 108Q150 104 146 52" w={7} />
      <Hand x={146} y={48} />
      <path d="M149 41L160 33M151 47L163 41" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
    </>
  );
}

const POSES: Record<InterestId, () => JSX.Element> = {
  engineering: Engineering,
  deduction: Deduction,
  "human-nature": HumanNature,
  music: Music,
  discovery: Discovery,
  purpose: Purpose,
};

export function InterestPose({ id }: { id: InterestId }) {
  const Pose = POSES[id];
  return <Pose />;
}
