import type { Metadata } from "next";
import Link from "next/link";
import { HarmonicCurves } from "@/components/lab/harmonic-curves";
import { Band } from "@/components/layout/tone";
import { PageIntro } from "@/components/layout/page-intro";

export const metadata: Metadata = {
  title: "Harmonic relationships",
  description: "Lissajous curves: pick a frequency ratio and a phase, and optionally hear the two tones behind the shape.",
  alternates: { canonical: "/lab/harmonics" },
};

export default function HarmonicsPage() {
  return (
    <>
      <PageIntro index="04" eyebrow="Lab · Experiment 03" title="Harmonic curves.">
        Pick a ratio and turn the phase. Sound is optional and starts only when you press play.
      </PageIntro>
      <Band tone="white">
        <div className="container-page py-[clamp(4rem,8vw,6.5rem)]">
          <HarmonicCurves />
        </div>
      </Band>
      <Band as="section" tone="black" aria-labelledby="how">
        <div className="container-page max-w-4xl py-[clamp(4rem,8vw,6.5rem)]">
          <h2 id="how" className="display text-[clamp(2.25rem,4vw,3.5rem)]">
            How it works
          </h2>
          <div className="mt-5 space-y-4 text-lg text-muted">
            <p>
              One sine wave drives the dot left and right, another drives it up and down:{" "}
              <code className="font-mono text-ink">x = A·sin(a·t + φ)</code>, <code className="font-mono text-ink">y = B·sin(b·t)</code>, for{" "}
              <em>t</em> from 0 to 2π. These figures are called Lissajous curves, after the physicist Jules Antoine Lissajous, who studied them in the 1850s.
            </p>
            <p>
              When the frequencies stand in a simple ratio, the curve closes on itself into a clean shape: 1:1 is an ellipse or a line, 2:1 a figure eight, 3:2
              a pretzel. The same simple ratios are the intervals that sound consonant: 2:1 is an octave, 3:2 a perfect fifth, 4:3 a perfect fourth, 5:4 a
              major third. Phase φ changes where one wave starts relative to the other, which twists the shape without changing its ratio. At a few exact phases
              (3:2 at 45°, for one) the curve folds onto itself and runs out and back along a single path.
            </p>
            <p>
              The tones are tuned to these exact whole-number ratios (just intonation), so the fifth here is a touch wider than a piano&apos;s, whose fifth is
              2<sup>7/12</sup> ≈ 1.498.
            </p>
          </div>
          <p className="mt-10">
            <Link href="/lab" className="link">
              ← Back to the lab
            </Link>
          </p>
        </div>
      </Band>
    </>
  );
}
