import type { Metadata } from "next";
import Link from "next/link";
import { OrderWithinChaos } from "@/components/lab/order-within-chaos";
import { Band } from "@/components/layout/tone";
import { PageIntro } from "@/components/layout/page-intro";

export const metadata: Metadata = {
  title: "Order within chaos",
  description: "Thirty scattered points, one slider: drag toward order and watch the relationships emerge.",
  alternates: { canonical: "/lab/order-within-chaos" },
};

export default function OrderWithinChaosPage() {
  return (
    <>
      <PageIntro index="04" eyebrow="Lab · Experiment 01" title="Order within chaos.">
        Drag the slider, or press Assemble.
      </PageIntro>
      <Band tone="white">
        <div className="container-page py-[clamp(4rem,8vw,6.5rem)]">
          <OrderWithinChaos />
        </div>
      </Band>
      <Band as="section" tone="black" aria-labelledby="how">
        <div className="container-page max-w-4xl py-[clamp(4rem,8vw,6.5rem)]">
          <h2 id="how" className="display text-[clamp(2.25rem,4vw,3.5rem)]">
            How it works
          </h2>
          <div className="mt-5 space-y-4 text-lg text-muted">
            <p>
              Every point starts at a position picked by a seeded random number generator, so the scatter is the same on every visit and on the server.
              Each point also has a place on a circle. Coherence <em>t</em> moves every point the same fraction of the way:{" "}
              <code className="font-mono text-ink">position = start + (target − start) × t</code>.
            </p>
            <p>
              Each point is tied to the one eleven places ahead of it. Thirty and eleven share no factor, so following the ties visits every point before
              coming home: a single unbroken star. In the scatter it looks like noise. The relationships never changed, only where you stood to look at them.
            </p>
            <p>That is most of debugging, too.</p>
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
