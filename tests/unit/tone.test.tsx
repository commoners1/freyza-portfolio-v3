import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WAVE_D, WaveEdge, tone } from "@/components/layout/tone";

describe("section tones", () => {
  it("maps black and white onto the scoped theme tokens", () => {
    expect(tone("black")).toEqual({ "data-theme": "dark" });
    expect(tone("white")).toEqual({ "data-theme": "paper" });
  });

  it("draws a closed wave that spans the full width", () => {
    expect(WAVE_D.startsWith("M0 20Q90 0 180 20T360 20")).toBe(true);
    expect(WAVE_D.endsWith("T1440 20V40H0Z")).toBe(true);
    const { container } = render(<WaveEdge />);
    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });
});
