import type { HTMLAttributes } from "react";

/**
 * Black and white sections. A page alternates
 * tones, black first; each section after the first draws a wave over the
 * one above it instead of a straight edge.
 */
export type Tone = "black" | "white";

/** Spread onto a section: the theme tokens are scoped by data-theme. */
export function tone(t: Tone) {
  return { "data-theme": t === "black" ? "dark" : "paper" } as const;
}

// Eight smooth crests across a 1440-wide box, flat along the bottom.
const CREST = 180;
export const WAVE_D = `M0 20Q${CREST / 2} 0 ${CREST} 20${Array.from({ length: 1440 / CREST - 1 }, (_, i) => `T${CREST * (i + 2)} 20`).join("")}V40H0Z`;

/** Put inside a `relative` section that carries a tone. Decorative. */
export function WaveEdge() {
  return (
    <svg aria-hidden="true" focusable="false" className="wave-edge" viewBox="0 0 1440 40" preserveAspectRatio="none">
      <path d={WAVE_D} />
    </svg>
  );
}

type BandProps = HTMLAttributes<HTMLElement> & {
  tone: Tone;
  as?: "div" | "section" | "nav" | "header" | "aside";
  /** The first band on a page sits on the page itself and has no wave. */
  wave?: boolean;
};

/**
 * A full-width section in one tone, drawing its wave over the band above.
 * Put a `container-page` inside it for the content width. A page that ends
 * on a white band marks its root with data-ends="white", and the footer
 * turns black (see themeCss).
 */
export function Band({ tone: t, as: Tag = "div", wave = true, className = "", children, ...rest }: BandProps) {
  return (
    <Tag {...rest} {...tone(t)} className={`relative ${className}`}>
      {wave ? <WaveEdge /> : null}
      {children}
    </Tag>
  );
}
