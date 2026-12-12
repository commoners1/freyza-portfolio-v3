"use client";

import { useEffect, useId, useRef, useState } from "react";
import { REVEAL, isCorrect, stages } from "@/lib/lab/cipher";

type Status = "idle" | "incorrect" | "solved";

/**
 * Two small ciphers, then a reflection. States: idle, incorrect,
 * solved, hint visible; feedback goes to a polite live region. The form
 * uses method="dialog" so even without JavaScript nothing is submitted
 * anywhere. Not a lock: the answers are in the source.
 */
export function CipherPuzzle() {
  const [index, setIndex] = useState(0);
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [hint, setHint] = useState(false);
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const revealRef = useRef<HTMLParagraphElement>(null);
  const moved = useRef(false);
  const done = index >= stages.length;
  const stage = stages[Math.min(index, stages.length - 1)];

  // After moving to a new stage (not on first load), put focus where the work is.
  useEffect(() => {
    if (!moved.current) return;
    (done ? revealRef.current : inputRef.current)?.focus();
  }, [index, done]);

  function check(e: React.FormEvent) {
    e.preventDefault();
    if (isCorrect(stage, value)) {
      setStatus("solved");
    } else {
      setStatus("incorrect");
    }
  }

  function next() {
    moved.current = true;
    setIndex((i) => i + 1);
    setValue("");
    setStatus("idle");
    setHint(false);
  }

  function reset() {
    moved.current = true;
    setIndex(0);
    setValue("");
    setStatus("idle");
    setHint(false);
  }

  const feedback =
    status === "solved"
      ? `Correct: ${stage.answer}. ${stage.explain}`
      : status === "incorrect"
        ? "Not quite. Look again, or take the hint."
        : "";

  return (
    <div className="rounded-[1.75rem] border-[3px] border-black bg-white p-[clamp(1.25rem,4vw,3rem)] text-black">
      <ol className="flex gap-2 font-mono text-xs uppercase tracking-[0.14em]" aria-label="Progress">
        {stages.map((s, i) => (
          <li
            key={s.id}
            aria-current={i === index ? "step" : undefined}
            className={`rounded-full border-2 border-black px-3 py-1 ${i < index ? "bg-black text-white" : i === index ? "bg-lime" : ""}`}
          >
            {i + 1} · {i < index ? "solved" : s.id}
          </li>
        ))}
        <li aria-current={done ? "step" : undefined} className={`rounded-full border-2 border-black px-3 py-1 ${done ? "bg-lime" : ""}`}>
          ✦
        </li>
      </ol>

      {done ? (
        <div className="mt-8">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#454545]">Pattern + curiosity</p>
          <p ref={revealRef} tabIndex={-1} className="display mt-3 text-[clamp(2.25rem,5.5vw,4.5rem)] outline-none">
            {REVEAL}
          </p>
          <p className="mt-6 max-w-xl text-[#454545]">
            That is the whole idea behind this site, and most of how I debug. Thanks for looking closer.
          </p>
          <button type="button" onClick={reset} className="btn mt-8 border-2 border-black">
            Start over
          </button>
        </div>
      ) : (
        <form method="dialog" onSubmit={check} className="mt-8" noValidate>
          <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#454545]">{stage.title}</h2>
          <p className="display mt-3 text-[clamp(2.25rem,5.5vw,4.5rem)]" aria-label={stage.puzzleLabel}>
            {stage.puzzle}
          </p>
          <label htmlFor={`${id}-answer`} className="mt-8 block font-semibold">
            Your answer
          </label>
          <div className="mt-2 flex flex-wrap gap-3">
            <input
              ref={inputRef}
              id={`${id}-answer`}
              name="answer"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (status === "incorrect") setStatus("idle");
              }}
              readOnly={status === "solved"}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-invalid={status === "incorrect"}
              aria-describedby={`${id}-feedback${hint ? ` ${id}-hint` : ""}`}
              className="min-w-0 flex-1 rounded-full border-[3px] border-black bg-white px-5 py-3 font-mono text-lg uppercase tracking-[0.12em] text-black outline-none focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black"
            />
            {status === "solved" ? (
              <button type="button" onClick={next} className="btn bg-black text-white">
                {index === stages.length - 1 ? "Reveal" : "Next cipher"} →
              </button>
            ) : (
              <button type="submit" className="btn bg-black text-white">
                Check
              </button>
            )}
          </div>

          <p id={`${id}-feedback`} aria-live="polite" className="mt-4 min-h-6 font-medium">
            {feedback}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" aria-expanded={hint} aria-controls={`${id}-hint`} onClick={() => setHint((h) => !h)} className="btn border-2 border-black">
              {hint ? "Hide hint" : "Show hint"}
            </button>
            <button type="button" onClick={reset} className="btn border-2 border-black">
              Reset
            </button>
          </div>
          <p id={`${id}-hint`} hidden={!hint} className="mt-4 rounded-2xl border-2 border-dashed border-black p-4">
            {stage.hint}
          </p>
        </form>
      )}
    </div>
  );
}
