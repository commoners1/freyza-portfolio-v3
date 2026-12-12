"use client";

import { useId, useState } from "react";
import { FaceSticker, type FaceStickerProps } from "@/components/art/stickers";
import { COAL, INK, LIME, PAPER } from "@/components/art/toon";
import { site } from "@/lib/site";

type Choice = Omit<FaceStickerProps, "className"> & { id: string; name: string; line: string; opener: string };

export const CHOICES: Choice[] = [
  {
    id: "hire",
    name: "Hire me",
    label: "HIRE ME ✦ HIRE ME ✦ HIRE ME ✦ HIRE ME ✦ ",
    bg: LIME,
    fg: INK,
    eyes: "shades",
    mouth: "smirk",
    line: "You're hiring. Tell me the role, the team and the timeline.",
    opener: "Hi Freyza, I'm hiring for a [role] on [team]. The timeline is [when]. Open to a chat?",
  },
  {
    id: "hi",
    name: "Just say hi",
    label: "SAY HI ✦ SAY HI ✦ SAY HI ✦ SAY HI ✦ ",
    bg: PAPER,
    fg: INK,
    eyes: "chill",
    mouth: "smile",
    line: "No agenda needed. A short hello is plenty.",
    opener: "Hi Freyza, I came across your portfolio and wanted to say hi. I'm [name] and I work on [thing].",
  },
  {
    id: "tech",
    name: "Talk tech",
    label: "TALK TECH ✦ TALK TECH ✦ TALK TECH ✦ ",
    bg: COAL,
    fg: PAPER,
    eyes: "glasses",
    mouth: "smirk",
    line: "Systems, payments, queues, Salesforce, AI. Bring a problem.",
    opener: "Hi Freyza, I'm curious how you'd approach [problem]. Do you have 20 minutes?",
  },
];

/**
 * "So… what brings you here?". Three sticker buttons; picking one
 * offers a ready-to-send opener for LinkedIn, the approved contact channel.
 */
export function StickerPicker() {
  const [picked, setPicked] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const panelId = useId();
  const choice = CHOICES.find((c) => c.id === picked);

  const copy = async () => {
    if (!choice) return;
    try {
      await navigator.clipboard.writeText(choice.opener);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <div role="group" aria-label="What brings you here?" className="flex flex-wrap justify-center gap-[clamp(0.9rem,4vw,3.5rem)]" data-stagger>
        {CHOICES.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={picked === c.id}
            aria-controls={panelId}
            onClick={() => {
              setPicked(c.id);
              setCopied(false);
            }}
            className="group w-[clamp(8.5rem,18vw,13.5rem)] rounded-full"
          >
            <FaceSticker
              {...c}
              className={[
                "block w-full transition-transform duration-500 ease-[cubic-bezier(0.3,1.7,0.5,1)] group-hover:-rotate-6 group-hover:scale-105",
                picked === c.id ? "rotate-3 scale-110" : "",
              ].join(" ")}
            />
            <span className="mt-3 block font-mono text-sm text-ink">{c.name}</span>
          </button>
        ))}
      </div>

      <div id={panelId} aria-live="polite" className="mx-auto mt-10 max-w-xl text-center">
        {choice ? (
          <>
            <p className="text-lg">{choice.line}</p>
            <p className="mt-4 rounded-2xl border border-rule bg-surface p-4 text-left font-mono text-sm leading-relaxed">{choice.opener}</p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button type="button" onClick={copy} className="btn btn-ghost">
                {copied ? "Copied ✓" : "Copy the opener"}
              </button>
              <a href={site.linkedin} rel="me noopener noreferrer" target="_blank" className="btn btn-fill">
                Message me on LinkedIn <span aria-hidden="true">↗</span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <a href={`mailto:${site.email}?body=${encodeURIComponent(choice.opener)}`} className="btn btn-ghost">
                Email it instead
              </a>
            </div>
          </>
        ) : (
          <p className="font-mono text-sm text-muted">Pick one and I&apos;ll hand you an opener.</p>
        )}
      </div>
    </div>
  );
}
