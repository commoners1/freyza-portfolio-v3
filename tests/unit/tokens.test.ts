import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, THEMES, brand, contrastRatio, themeCss, tokens } from "@/lib/theme/tokens";

describe("theme tokens", () => {
  it("computes known WCAG contrast ratios", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 1);
    expect(contrastRatio("#FFFFFF", "#FFFFFF")).toBeCloseTo(1, 5);
  });

  it("is built on the owner's five colours, dark first", () => {
    expect(DEFAULT_THEME).toBe("dark");
    expect(tokens.dark.background).toBe(brand.black);
    expect(tokens.dark.surface).toBe(brand.charcoal);
    expect(tokens.dark.text).toBe(brand.white);
    expect(tokens.dark.fill).toBe(brand.green);
    expect(tokens.paper.background).toBe(brand.white);
  });

  // WCAG 2.2 AA: 4.5:1 for body text, on every surface it can sit on.
  for (const name of THEMES) {
    const t = tokens[name];
    for (const surface of ["background", "surface"] as const) {
      for (const fg of ["text", "muted", "accent"] as const) {
        it(`${name}: ${fg} on ${surface} meets 4.5:1`, () => {
          expect(contrastRatio(t[fg], t[surface])).toBeGreaterThanOrEqual(4.5);
        });
      }
    }
    it(`${name}: text on the green fill meets 4.5:1`, () => {
      expect(contrastRatio(t.onFill, t.fill)).toBeGreaterThanOrEqual(4.5);
    });
  }

  it("documents why mid gray is not the muted text colour", () => {
    expect(contrastRatio(brand.gray, brand.black)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(brand.gray, brand.charcoal)).toBeLessThan(4.5);
  });

  it("keeps green away from text on paper", () => {
    expect(contrastRatio(brand.green, brand.white)).toBeLessThan(3);
    expect(tokens.paper.accent).not.toBe(brand.green);
  });

  it("emits dark as the default and paper as an explicit choice", () => {
    const css = themeCss();
    expect(css).toContain(':root,[data-theme="dark"]');
    expect(css).toContain('[data-theme="paper"]');
    expect(css).not.toContain("prefers-color-scheme");
    expect(css).toContain(`--fill:${brand.green}`);
  });
});
