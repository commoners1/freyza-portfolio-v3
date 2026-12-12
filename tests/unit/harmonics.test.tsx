import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HarmonicCurves } from "@/components/lab/harmonic-curves";
import { DEFAULTS, RATIOS, isFolded, lissajousPath, lissajousPoints, toneFrequencies } from "@/lib/geometry/lissajous";

describe("Lissajous maths", () => {
  it("offers the spec's ratios, defaulting to 3:2 at a phase that draws a closed figure", () => {
    expect(RATIOS.map((r) => `${r.a}:${r.b}`)).toEqual(["1:1", "2:1", "3:2", "4:3", "5:4"]);
    const d = RATIOS[DEFAULTS.ratio];
    expect(`${d.a}:${d.b} ${d.interval}`).toBe("3:2 Perfect fifth");
    expect(isFolded(d, DEFAULTS.phase)).toBe(false);
  });

  it("knows exactly when a curve folds onto itself", () => {
    const folded = (a: number, b: number) =>
      Array.from({ length: 361 }, (_, i) => i / 2).filter((p) => isFolded({ a, b }, p));
    expect(folded(1, 1)).toEqual([0, 180]);
    expect(folded(2, 1)).toEqual([90]);
    expect(folded(3, 2)).toEqual([45, 135]);
    expect(folded(4, 3)).toEqual([30, 90, 150]);
    expect(folded(5, 4)).toEqual([22.5, 67.5, 112.5, 157.5]);
    // A folded curve really retraces: the point at t and at c − t coincide.
    const pts = lissajousPoints({ a: 3, b: 2, phaseDeg: 45, samples: 600 });
    const unique = new Set(pts.map(([x, y]) => `${Math.round(x)},${Math.round(y)}`));
    expect(unique.size).toBeLessThan(pts.length * 0.6);
  });

  it("samples a closed curve from 0 to 2π", () => {
    const pts = lissajousPoints({ a: 3, b: 2, phaseDeg: 45 });
    expect(pts).toHaveLength(601);
    expect(pts[0][0]).toBeCloseTo(pts[600][0], 1);
    expect(pts[0][1]).toBeCloseTo(pts[600][1], 1);
    for (const [x, y] of pts) {
      expect(x).toBeGreaterThanOrEqual(32);
      expect(x).toBeLessThanOrEqual(368);
      expect(y).toBeGreaterThanOrEqual(32);
      expect(y).toBeLessThanOrEqual(368);
    }
  });

  it("puts phase on x: at t=0, x = centre + A·sin(φ) and y = centre", () => {
    expect(lissajousPoints({ a: 1, b: 1, phaseDeg: 90 })[0]).toEqual([368, 200]);
    expect(lissajousPoints({ a: 1, b: 1, phaseDeg: 0 })[0]).toEqual([200, 200]);
    expect(lissajousPath({ a: 1, b: 1, phaseDeg: 0, samples: 2 })).toMatch(/^M200 200L/);
  });

  it("tunes the two tones to the exact ratio", () => {
    expect(toneFrequencies({ a: 3, b: 2 })).toEqual([330, 220]);
    expect(toneFrequencies({ a: 2, b: 1 })).toEqual([220, 110]);
  });
});

/** A fake Web Audio graph that records what the component does with it. */
class FakeAudioContext {
  static instances: FakeAudioContext[] = [];
  currentTime = 0;
  destination = {};
  closed = false;
  oscillators: { frequency: number; started: boolean; stopped: boolean }[] = [];
  constructor() {
    FakeAudioContext.instances.push(this);
  }
  createGain() {
    return { gain: { value: 0, cancelScheduledValues() {}, setTargetAtTime() {} }, connect() {} };
  }
  createOscillator() {
    const rec = { frequency: 0, started: false, stopped: false };
    this.oscillators.push(rec);
    return {
      type: "sine",
      frequency: {
        set value(v: number) {
          rec.frequency = v;
        },
        setTargetAtTime(v: number) {
          rec.frequency = v;
        },
      },
      connect() {},
      start: () => (rec.started = true),
      stop: () => (rec.stopped = true),
    };
  }
  close() {
    this.closed = true;
    return Promise.resolve();
  }
}

describe("HarmonicCurves audio (opt-in)", () => {
  beforeEach(() => {
    FakeAudioContext.instances = [];
    vi.stubGlobal("AudioContext", FakeAudioContext);
    vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }));
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("makes no sound until asked, follows the ratio, and stops cleanly", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<HarmonicCurves />);
    expect(FakeAudioContext.instances).toHaveLength(0);

    await user.click(screen.getByRole("button", { name: "Play the perfect fifth" }));
    const ctx = FakeAudioContext.instances[0];
    expect(ctx.oscillators.map((o) => o.frequency)).toEqual([330, 220]);

    await user.click(screen.getByRole("radio", { name: /2:1/ }));
    expect(ctx.oscillators.map((o) => o.frequency)).toEqual([220, 110]);

    const mute = screen.getByRole("button", { name: "Mute" });
    await user.click(mute);
    expect(screen.getByRole("button", { name: "Unmute" }).getAttribute("aria-pressed")).toBe("true");

    await user.click(screen.getByRole("button", { name: "Stop sound" }));
    vi.advanceTimersByTime(200);
    expect(ctx.oscillators.every((o) => o.stopped)).toBe(true);
    expect(ctx.closed).toBe(true);
  });

  it("closes the audio when the component unmounts mid-play", async () => {
    const { unmount } = render(<HarmonicCurves />);
    await userEvent.click(screen.getByRole("button", { name: /^Play the/ }));
    unmount();
    expect(FakeAudioContext.instances[0].closed).toBe(true);
  });

  it("keeps the curve still under reduced motion and says why", async () => {
    render(<HarmonicCurves />);
    await userEvent.click(screen.getByRole("button", { name: "Let the phase drift" }));
    expect(screen.getByText(/asks for reduced motion/)).toBeTruthy();
    expect(screen.getByRole("slider", { name: "Phase" })).toHaveProperty("value", String(DEFAULTS.phase));
  });
});
