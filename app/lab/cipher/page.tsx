import type { Metadata } from "next";
import Link from "next/link";
import { CipherPuzzle } from "@/components/lab/cipher-puzzle";
import { Band } from "@/components/layout/tone";
import { PageIntro } from "@/components/layout/page-intro";

export const metadata: Metadata = {
  title: "A small cipher",
  description: "Two classic ciphers with a hint each, and a line at the end. A game, not a lock.",
  alternates: { canonical: "/lab/cipher" },
};

export default function CipherPage() {
  return (
    <>
      <PageIntro index="04" eyebrow="Lab · Experiment 02" title="A small cipher.">
        Two classic ciphers. Crack them both for a line at the end.
      </PageIntro>
      <Band tone="white">
        <div className="container-page max-w-5xl py-[clamp(4rem,8vw,6.5rem)]">
          <CipherPuzzle />
        </div>
      </Band>
      <Band as="section" tone="black" aria-labelledby="fine-print">
        <div className="container-page max-w-4xl py-[clamp(4rem,8vw,6.5rem)]">
          <h2 id="fine-print" className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
            The fine print
          </h2>
          <p className="mt-3 text-muted">
            This is a game, not security. The answers are in this page&apos;s source, nothing you type leaves your browser, and nothing is saved. Real
            encryption is a different animal: it keeps secrets with keys, not by hiding the method.
          </p>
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
