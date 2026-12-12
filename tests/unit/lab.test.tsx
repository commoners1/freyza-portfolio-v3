import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CipherPuzzle } from "@/components/lab/cipher-puzzle";
import { OrderWithinChaos } from "@/components/lab/order-within-chaos";
import { ArchitectureExplorer } from "@/components/work/architecture-explorer";
import { getProject } from "@/content/projects";
import { buildFigure, describeCoherence, mulberry32, positionsAt } from "@/lib/geometry/chaos";
import { a1z26, caesar, isCorrect, normalize, stages } from "@/lib/lab/cipher";

// GSAP reads matchMedia on import; jsdom has none. Nothing matches, so motion counts as reduced.
vi.hoisted(() => {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
});

afterEach(cleanup);

describe("order within chaos geometry", () => {
  it("is deterministic for a seed", () => {
    expect(buildFigure()).toEqual(buildFigure());
    const a = mulberry32(7);
    const b = mulberry32(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    expect(buildFigure({ seed: 2 }).start).not.toEqual(buildFigure().start);
  });

  it("starts at the scatter, ends on the circle, and clamps", () => {
    const f = buildFigure();
    expect(positionsAt(f, 0)).toEqual(f.start);
    expect(positionsAt(f, 100)).toEqual(f.target);
    expect(positionsAt(f, -20)).toEqual(f.start);
    expect(positionsAt(f, 140)).toEqual(f.target);
    const mid = positionsAt(f, 50)[3];
    expect(mid.x).toBeCloseTo((f.start[3].x + f.target[3].x) / 2, 1);
    for (const p of f.target) expect(Math.hypot(p.x - 200, p.y - 200)).toBeCloseTo(160, 0);
  });

  it("links form one unbroken star (every point visited once)", () => {
    const f = buildFigure();
    const seen = new Set<number>();
    let i = 0;
    do {
      seen.add(i);
      i = f.links[i][1];
    } while (i !== 0);
    expect(seen.size).toBe(f.start.length);
  });

  it("describes the three stages from the spec", () => {
    expect(describeCoherence(0)).toBe("Not everything is immediately apparent.");
    expect(describeCoherence(50)).toBe("The relationships begin to emerge.");
    expect(describeCoherence(100)).toBe("The pattern was there all along.");
  });
});

describe("OrderWithinChaos", () => {
  it("has a labelled slider with a value and updates the description", async () => {
    render(<OrderWithinChaos initial={10} />);
    const slider = screen.getByRole("slider", { name: /coherence/i });
    expect(slider).toHaveProperty("value", "10");
    expect(screen.getByText("Not everything is immediately apparent.")).toBeTruthy();
    // Reduced motion in jsdom (no match): Assemble jumps straight to 100.
    await userEvent.click(screen.getByRole("button", { name: "Assemble" }));
    expect(slider).toHaveProperty("value", "100");
    expect(screen.getByText("The pattern was there all along.")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(slider).toHaveProperty("value", "10");
  });
});

describe("cipher", () => {
  it("decodes the two stages", () => {
    expect(a1z26(stages[0].puzzle)).toBe(stages[0].answer);
    expect(caesar(stages[1].puzzle.replace(/ /g, ""), -3)).toBe(stages[1].answer);
    expect(caesar("abc", 3)).toBe("def");
  });

  it("normalises answers: trimmed, case-insensitive, spaces and punctuation ignored", () => {
    expect(normalize("  pat-tern! ")).toBe("PATTERN");
    expect(isCorrect(stages[0], " Pattern ")).toBe(true);
    expect(isCorrect(stages[0], "patterns")).toBe(false);
  });

  it("walks idle → incorrect → hint → solved → reveal → reset", async () => {
    const user = userEvent.setup();
    render(<CipherPuzzle />);
    const input = () => screen.getByLabelText("Your answer");
    await user.type(input(), "nope");
    await user.click(screen.getByRole("button", { name: "Check" }));
    expect(screen.getByText(/Not quite/)).toBeTruthy();
    expect(input().getAttribute("aria-invalid")).toBe("true");

    const hintBtn = screen.getByRole("button", { name: "Show hint" });
    await user.click(hintBtn);
    expect(hintBtn.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(stages[0].hint).hidden).toBe(false);

    await user.clear(input());
    await user.type(input(), "pattern{Enter}");
    expect(screen.getByText(/Correct: PATTERN/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Next cipher/ }));
    expect(document.activeElement).toBe(input());

    await user.type(input(), "curiosity");
    await user.click(screen.getByRole("button", { name: "Check" }));
    await user.click(screen.getByRole("button", { name: /Reveal/ }));
    expect(screen.getByText(/Observe what others overlook/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Start over" }));
    expect(screen.getByText(stages[0].puzzle)).toBeTruthy();
  });
});

describe("ArchitectureExplorer", () => {
  it("selects nodes, shows details and lists connections", async () => {
    const user = userEvent.setup();
    render(<ArchitectureExplorer architecture={getProject("donation-ecosystem")!.architecture} />);
    const api = screen.getByRole("button", { name: /^API/ });
    expect(api.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("heading", { level: 3, name: "API" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /Payment gateways/ }));
    expect(screen.getByRole("heading", { level: 3, name: "Payment gateways" })).toBeTruthy();
    expect(screen.getByText(/exactly once/)).toBeTruthy();
    const panel = screen.getByRole("heading", { level: 3, name: "Payment gateways" }).closest("[aria-live]") as HTMLElement;
    expect(panel.textContent).toContain("webhook with the result");
    expect(panel.textContent).toContain("starts a payment");
    expect(api.getAttribute("aria-pressed")).toBe("false");
    expect(screen.getByText("The whole system as text")).toBeTruthy();
  });
});
