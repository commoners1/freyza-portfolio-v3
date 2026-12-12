import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Constellation, TOUR_MS } from "@/components/home/constellation";
import { interests } from "@/content/interests";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** Motion allowed: the tour may run. */
function allowMotion(ok = true) {
  vi.stubGlobal("matchMedia", (q: string) => ({
    matches: q.includes("no-preference") ? ok : false,
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

function heading() {
  return screen.getAllByRole("heading", { level: 3 })[0].textContent;
}

// jsdom ignores CSS, so both button groups (ring + small-screen grid) render; test the first.
function ring() {
  return within(screen.getAllByRole("group", { name: "Interests" })[0]);
}

describe("Constellation", () => {
  it("has six topics with Engineering selected by default", () => {
    render(<Constellation items={interests} />);
    const buttons = ring().getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual([
      "Engineering",
      "Deduction",
      "Human nature",
      "Music",
      "Discovery",
      "Purpose",
    ]);
    expect(ring().getByRole("button", { name: "Engineering" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("heading", { name: "Engineering" })).toBeTruthy();
  });

  it("selecting a topic updates the panel, the pose and the pressed state", async () => {
    render(<Constellation items={interests} />);
    await userEvent.click(ring().getByRole("button", { name: "Music" }));
    expect(screen.getByRole("heading", { name: "Music" })).toBeTruthy();
    expect(screen.getByText(/I play guitar/)).toBeTruthy();
    // jsdom ignores CSS, so the desktop and small-screen copies of the card both render.
    expect(screen.getAllByRole("img", { name: /music pose/i }).length).toBeGreaterThan(0);
    expect(ring().getByRole("button", { name: "Music" }).getAttribute("aria-pressed")).toBe("true");
    expect(ring().getByRole("button", { name: "Engineering" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("works from the keyboard", async () => {
    render(<Constellation items={interests} />);
    ring().getByRole("button", { name: "Deduction" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(screen.getByRole("heading", { name: "Deduction" })).toBeTruthy();
    await userEvent.tab();
    await userEvent.keyboard(" ");
    expect(screen.getByRole("heading", { name: "Human nature" })).toBeTruthy();
  });

  it("announces changes politely when it is not touring", () => {
    // jsdom 31.1+ has its own matchMedia (motion allowed), so say so explicitly.
    allowMotion(false);
    render(<Constellation items={interests} />);
    expect(screen.getByRole("heading", { name: "Engineering" }).closest("[aria-live]")?.getAttribute("aria-live")).toBe(
      "polite",
    );
  });

  describe("the tour", () => {
    it("moves to the next topic every few seconds, quietly for screen readers", () => {
      allowMotion();
      vi.useFakeTimers();
      render(<Constellation items={interests} />);
      expect(heading()).toBe("Engineering");
      expect(screen.getByRole("heading", { name: "Engineering" }).closest("[aria-live]")?.getAttribute("aria-live")).toBe("off");
      act(() => vi.advanceTimersByTime(TOUR_MS));
      expect(heading()).toBe("Deduction");
      act(() => vi.advanceTimersByTime(TOUR_MS * 5));
      expect(heading()).toBe("Engineering");
    });

    it("stops for good once a topic is picked, and announces again", () => {
      allowMotion();
      vi.useFakeTimers();
      render(<Constellation items={interests} />);
      act(() => ring().getByRole("button", { name: "Music" }).click());
      act(() => vi.advanceTimersByTime(TOUR_MS * 3));
      expect(heading()).toBe("Music");
      expect(screen.getByRole("heading", { name: "Music" }).closest("[aria-live]")?.getAttribute("aria-live")).toBe("polite");
    });

    it("can be paused and played", () => {
      allowMotion();
      vi.useFakeTimers();
      render(<Constellation items={interests} />);
      act(() => screen.getByRole("button", { name: /pause the tour/i }).click());
      act(() => vi.advanceTimersByTime(TOUR_MS * 3));
      expect(heading()).toBe("Engineering");
      act(() => screen.getByRole("button", { name: /play the tour/i }).click());
      act(() => vi.advanceTimersByTime(TOUR_MS));
      expect(heading()).toBe("Deduction");
    });

    it("waits while a topic has keyboard focus", () => {
      allowMotion();
      vi.useFakeTimers();
      render(<Constellation items={interests} />);
      act(() => ring().getByRole("button", { name: "Purpose" }).focus());
      act(() => vi.advanceTimersByTime(TOUR_MS * 3));
      expect(heading()).toBe("Engineering");
    });

    it("never runs when reduced motion is asked for", () => {
      allowMotion(false);
      vi.useFakeTimers();
      render(<Constellation items={interests} />);
      act(() => vi.advanceTimersByTime(TOUR_MS * 3));
      expect(heading()).toBe("Engineering");
      expect(screen.queryByRole("button", { name: /tour/i })).toBeNull();
    });
  });

  describe("the small-screen slider", () => {
    const track = () => document.querySelector<HTMLElement>("[data-track]")!;
    const shift = () => track().style.transform;
    const frames = () => act(() => vi.advanceTimersByTime(100));

    it("has only the pill and two arrows: one group of topic buttons, the desktop one", () => {
      render(<Constellation items={interests} />);
      expect(screen.getAllByRole("group", { name: "Interests" })).toHaveLength(1);
      expect(document.querySelector("[data-slider]")?.getAttribute("aria-hidden")).toBe("true");
    });

    it("shows one pill and steps with the arrows", async () => {
      render(<Constellation items={interests} />);
      expect(shift()).toBe("translateX(0%)");
      await userEvent.click(screen.getByRole("button", { name: "Next interest" }));
      expect(heading()).toBe("Deduction");
      expect(shift()).toBe("translateX(-100%)");
      await userEvent.click(screen.getByRole("button", { name: "Previous interest" }));
      expect(heading()).toBe("Engineering");
    });

    it("slides forward from the last topic onto the first, never back", () => {
      vi.useFakeTimers();
      render(<Constellation items={interests} />);
      act(() => screen.getByRole("button", { name: "Previous interest" }).click());
      frames();
      expect(shift()).toBe("translateX(-500%)");
      act(() => screen.getByRole("button", { name: "Next interest" }).click());
      expect(heading()).toBe("Engineering");
      // onto the copy of the first at the end of the track...
      expect(shift()).toBe("translateX(-600%)");
      // ...then, once the slide ends, back to the real one without a slide.
      fireEvent.transitionEnd(track());
      expect(shift()).toBe("translateX(0%)");
      // The hop back carries no transition at all, so it can never slide backwards.
      expect(track().className).not.toMatch(/transition|duration/);
      expect(track().style.transition + track().style.transitionDuration).toBe("");
      frames();
      expect(track().className).toContain("transition-transform");
    });

    it("snaps back even when the slide never ran", () => {
      vi.useFakeTimers();
      render(<Constellation items={interests} />);
      act(() => screen.getByRole("button", { name: "Previous interest" }).click());
      frames();
      act(() => screen.getByRole("button", { name: "Next interest" }).click());
      expect(shift()).toBe("translateX(-600%)");
      act(() => vi.advanceTimersByTime(800));
      expect(shift()).toBe("translateX(0%)");
    });

    it("going back from the first hops to the copy, then slides to the last", () => {
      vi.useFakeTimers();
      render(<Constellation items={interests} />);
      act(() => screen.getByRole("button", { name: "Previous interest" }).click());
      expect(heading()).toBe("Purpose");
      expect(shift()).toBe("translateX(-600%)");
      frames();
      expect(shift()).toBe("translateX(-500%)");
    });

    it("follows a swipe", () => {
      render(<Constellation items={interests} />);
      const slider = document.querySelector<HTMLElement>("[data-slider]")!;
      fireEvent.pointerDown(slider, { clientX: 200 });
      fireEvent.pointerUp(slider, { clientX: 120 });
      expect(heading()).toBe("Deduction");
      fireEvent.pointerDown(slider, { clientX: 120 });
      fireEvent.pointerUp(slider, { clientX: 200 });
      expect(heading()).toBe("Engineering");
    });
  });
});
