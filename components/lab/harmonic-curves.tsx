"use client";

import { useEffect, useId, useRef, useState } from "react";
import { DEFAULTS, RATIOS, isFolded, lissajousPath, toneFrequencies, type Ratio } from "@/lib/geometry/lissajous";

const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/**
 * Two frequencies drawn against each other. Pick a ratio and a phase;
 * optionally let the phase drift, and optionally hear the two tones.
 * Sound starts only on an explicit press, never by itself, and stops when
 * the page goes away. The drift pauses offscreen and is unavailable under
 * reduced motion.
 */
export function HarmonicCurves() {
  const [ratioIndex, setRatioIndex] = useState<number>(DEFAULTS.ratio);
  const [phase, setPhase] = useState<number>(DEFAULTS.phase);
  const [drifting, setDrifting] = useState(false);
  const [motionNote, setMotionNote] = useState(false);
  const ratio = RATIOS[ratioIndex];
  const id = useId();
  const figureRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<number>(DEFAULTS.phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  const tones = useTones(ratio);

  // Phase drift: one rAF loop, only while asked for and only while visible.
  useEffect(() => {
    if (!drifting) return;
    let raf = 0;
    let visible = true;
    let dir = 1;
    const tick = () => {
      let next = phaseRef.current + 0.4 * dir;
      if (next >= 180 || next <= 0) {
        dir = -dir;
        next = Math.min(180, Math.max(0, next));
      }
      phaseRef.current = Math.round(next * 10) / 10;
      setPhase(phaseRef.current);
      raf = visible ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    });
    if (figureRef.current) io.observe(figureRef.current);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [drifting]);

  function toggleDrift() {
    if (!drifting && !window.matchMedia(MOTION_OK).matches) {
      setMotionNote(true);
      return;
    }
    setDrifting((d) => !d);
  }

  function reset() {
    setDrifting(false);
    setRatioIndex(DEFAULTS.ratio);
    setPhase(DEFAULTS.phase);
    tones.stop();
  }

  const shownPhase = Math.round(phase);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-12">
      <div ref={figureRef} className="sticker mx-auto aspect-square w-full max-w-[34rem] bg-white lg:col-span-7">
        <svg viewBox="0 0 400 400" role="img" aria-label={`Lissajous curve, ratio ${ratio.a} to ${ratio.b}, phase ${shownPhase} degrees`} className="block size-full">
          <g stroke="#E4E4E4" strokeWidth={1}>
            <line x1={200} y1={20} x2={200} y2={380} />
            <line x1={20} y1={200} x2={380} y2={200} />
          </g>
          <path d={lissajousPath({ a: ratio.a, b: ratio.b, phaseDeg: phase })} fill="none" stroke="#0F0F0F" strokeWidth={7} strokeLinejoin="round" />
          <path d={lissajousPath({ a: ratio.a, b: ratio.b, phaseDeg: phase })} fill="none" stroke="#C7FF2E" strokeWidth={3.5} strokeLinejoin="round" />
        </svg>
      </div>

      <div className="space-y-8 lg:col-span-5">
        <fieldset>
          <legend className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Frequency ratio x : y</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {RATIOS.map((r, i) => (
              <label key={`${r.a}:${r.b}`} className="cursor-pointer">
                <input
                  type="radio"
                  name={`${id}-ratio`}
                  value={i}
                  checked={i === ratioIndex}
                  onChange={() => setRatioIndex(i)}
                  className="peer sr-only"
                />
                <span className="block rounded-full border-2 border-rule px-4 py-2 font-mono text-sm transition-colors peer-checked:border-black peer-checked:bg-fill peer-checked:text-on-fill peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                  {r.a}:{r.b}
                  <span className="sr-only">, {r.interval}</span>
                </span>
              </label>
            ))}
          </div>
          <p className="mt-3 text-lg">
            <span className="font-semibold">{ratio.interval}.</span>{" "}
            <span className="text-muted">
              x completes {ratio.a} {ratio.a === 1 ? "cycle" : "cycles"} while y completes {ratio.b}.
            </span>
          </p>
        </fieldset>

        <div>
          <div className="flex items-end justify-between gap-4">
            <label htmlFor={`${id}-phase`} className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
              Phase
            </label>
            <output htmlFor={`${id}-phase`} className="display text-[3rem] leading-[0.8] tabular-nums">
              {shownPhase}°
            </output>
          </div>
          <input
            id={`${id}-phase`}
            type="range"
            min={0}
            max={180}
            step={1}
            value={shownPhase}
            onChange={(e) => {
              setDrifting(false);
              setPhase(Number(e.target.value));
            }}
            aria-valuetext={`${shownPhase} degrees`}
            className="chaos-range mt-4 w-full"
          />
          <p aria-live="polite" className="mt-2 min-h-12 text-sm text-muted">
            {isFolded(ratio, shownPhase)
              ? `At ${shownPhase}° this ratio folds onto itself: the curve runs out and back along one path instead of closing into a loop.`
              : ""}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" aria-pressed={drifting} onClick={toggleDrift} className="btn btn-ghost">
            {drifting ? "Stop the drift" : "Let the phase drift"}
          </button>
          <button type="button" onClick={reset} className="btn btn-ghost">
            Reset
          </button>
        </div>
        {motionNote ? (
          <p role="status" className="text-sm text-muted">
            Your device asks for reduced motion, so the curve stays still. The phase slider does the same thing by hand.
          </p>
        ) : null}

        <section aria-labelledby={`${id}-sound`} className="rounded-[1.5rem] border border-rule bg-surface p-5">
          <h2 id={`${id}-sound`} className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
            Hear it (optional)
          </h2>
          <p className="mt-2 text-sm text-muted">
            Two sine tones at {toneFrequencies(ratio).join(" and ")} Hz, synthesised in your browser. Nothing plays until you press play.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {tones.playing ? (
              <>
                <button type="button" onClick={tones.stop} className="btn btn-fill">
                  Stop sound
                </button>
                <button type="button" aria-pressed={tones.muted} onClick={tones.toggleMute} className="btn btn-ghost">
                  {tones.muted ? "Unmute" : "Mute"}
                </button>
              </>
            ) : (
              <button type="button" onClick={tones.play} className="btn btn-fill">
                Play the {ratio.interval.toLowerCase()}
              </button>
            )}
          </div>
          <label htmlFor={`${id}-volume`} className="mt-4 block font-mono text-xs uppercase tracking-[0.14em] text-muted">
            Volume
          </label>
          <input
            id={`${id}-volume`}
            type="range"
            min={0}
            max={100}
            value={tones.volume}
            onChange={(e) => tones.setVolume(Number(e.target.value))}
            aria-valuetext={`${tones.volume} percent`}
            className="chaos-range w-full"
          />
          {tones.unsupported ? (
            <p role="status" className="mt-2 text-sm text-muted">
              This browser cannot synthesise sound, but the curve works the same.
            </p>
          ) : null}
        </section>
      </div>
    </div>
  );
}

type Tones = {
  playing: boolean;
  muted: boolean;
  volume: number;
  unsupported: boolean;
  play: () => void;
  stop: () => void;
  toggleMute: () => void;
  setVolume: (v: number) => void;
};

/** Web Audio: two sine oscillators into one gain. Created on Play, closed on Stop and on unmount. */
function useTones(ratio: Ratio): Tones {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolumeState] = useState(30);
  const [unsupported, setUnsupported] = useState(false);
  const audio = useRef<{ ctx: AudioContext; gain: GainNode; oscs: OscillatorNode[] } | null>(null);

  const level = (v: number, m: boolean) => (m ? 0 : (v / 100) * 0.2);

  function ramp(gain: GainNode, ctx: AudioContext, to: number) {
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setTargetAtTime(to, ctx.currentTime, 0.04);
  }

  function play() {
    const Ctx = typeof window !== "undefined" ? window.AudioContext : undefined;
    if (!Ctx) return setUnsupported(true);
    const ctx = new Ctx();
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);
    const oscs = toneFrequencies(ratio).map((f) => {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      o.connect(gain);
      o.start();
      return o;
    });
    audio.current = { ctx, gain, oscs };
    ramp(gain, ctx, level(volume, muted));
    setPlaying(true);
  }

  function stop() {
    const a = audio.current;
    audio.current = null;
    setPlaying(false);
    if (!a) return;
    ramp(a.gain, a.ctx, 0);
    setTimeout(() => {
      a.oscs.forEach((o) => o.stop());
      void a.ctx.close();
    }, 150);
  }

  // Follow the ratio while playing.
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    toneFrequencies(ratio).forEach((f, i) => a.oscs[i].frequency.setTargetAtTime(f, a.ctx.currentTime, 0.03));
  }, [ratio]);

  // Never leave sound running after the page goes away.
  useEffect(
    () => () => {
      const a = audio.current;
      audio.current = null;
      if (a) {
        a.oscs.forEach((o) => o.stop());
        void a.ctx.close();
      }
    },
    [],
  );

  return {
    playing,
    muted,
    volume,
    unsupported,
    play,
    stop,
    toggleMute() {
      const m = !muted;
      setMuted(m);
      if (audio.current) ramp(audio.current.gain, audio.current.ctx, level(volume, m));
    },
    setVolume(v) {
      setVolumeState(v);
      if (audio.current) ramp(audio.current.gain, audio.current.ctx, level(v, muted));
    },
  };
}
