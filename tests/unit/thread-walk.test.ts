import { describe, expect, it } from "vitest";
import { walk } from "@/components/home/thread-path";

describe("thread path walk", () => {
  it("measures straight segments exactly and splits off the hero part", () => {
    // Two straight cubics (controls on the line): 0,0 → 0,300 (the hero part), then 0,300 → 0,600.
    const out = walk(
      [0, 0],
      [
        [[0, 100], [0, 200], [0, 300]],
        [[0, 400], [0, 500], [0, 600]],
      ],
      1,
    );
    expect(out.heroLen).toBeCloseTo(300, 6);
    expect(out.total).toBeCloseTo(600, 6);
    // Samples cover only the part after the hero, in order, ending at the path's end.
    expect(out.samples[0][0]).toBeGreaterThan(300);
    expect(out.samples.at(-1)).toEqual([expect.closeTo(600, 6), expect.closeTo(600, 6)]);
    for (let i = 1; i < out.samples.length; i++) expect(out.samples[i][0]).toBeGreaterThan(out.samples[i - 1][0]);
  });

  it("is within half a percent of the true length on a curve", () => {
    // A quarter circle of radius 100 as the standard cubic (k = 0.5523): true length 50π ≈ 157.08.
    const k = 55.23;
    const { total } = walk([100, 0], [[[100, k], [k, 100], [0, 100]]], 0);
    expect(Math.abs(total - 50 * Math.PI) / (50 * Math.PI)).toBeLessThan(0.005);
  });
});
