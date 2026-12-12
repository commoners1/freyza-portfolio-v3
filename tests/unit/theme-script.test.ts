import { afterEach, describe, expect, it } from "vitest";
import { initScript } from "@/lib/theme/script";

afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
  document.documentElement.classList.remove("js");
});

describe("init script", () => {
  it("marks html with js and ignores an old stored theme", () => {
    localStorage.setItem("theme", "paper");
    new Function(initScript)();
    expect(document.documentElement.classList.contains("js")).toBe(true);
    expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
  });
});

describe("opening loader flag", () => {
  const motion = (ok: boolean) =>
    Object.defineProperty(window, "matchMedia", { configurable: true, value: () => ({ matches: ok }) });

  afterEach(() => {
    sessionStorage.clear();
    document.documentElement.classList.remove("is-opening", "is-lite", "intro-css");
  });

  it("covers the first page of a visit when motion is welcome", () => {
    motion(true);
    new Function(initScript)();
    expect(document.documentElement.classList.contains("is-opening")).toBe(true);
  });

  describe("where it would only cost time", () => {
    const set = (key: string, value: unknown) => Object.defineProperty(navigator, key, { configurable: true, value });
    afterEach(() => {
      set("connection", undefined);
      set("deviceMemory", undefined);
    });

    it.each(["slow-2g", "2g", "3g"])("skips it on a %s connection", (effectiveType) => {
      motion(true);
      set("connection", { effectiveType, saveData: false });
      new Function(initScript)();
      expect(document.documentElement.classList.contains("is-opening")).toBe(false);
      expect(document.documentElement.classList.contains("is-lite")).toBe(true);
    });

    it("skips it with data saver on, and on a low-memory phone", () => {
      motion(true);
      set("connection", { effectiveType: "4g", saveData: true });
      new Function(initScript)();
      expect(document.documentElement.classList.contains("is-opening")).toBe(false);
      set("connection", { effectiveType: "4g", saveData: false });
      set("deviceMemory", 2);
      new Function(initScript)();
      expect(document.documentElement.classList.contains("is-opening")).toBe(false);
    });

    it("keeps it on 4G with enough memory", () => {
      motion(true);
      set("connection", { effectiveType: "4g", saveData: false });
      set("deviceMemory", 8);
      new Function(initScript)();
      expect(document.documentElement.classList.contains("is-opening")).toBe(true);
      expect(document.documentElement.classList.contains("is-lite")).toBe(false);
    });
  });

  it("skips it later in the visit, where the hero's entrance is CSS from the first paint (LCP)", () => {
    motion(true);
    sessionStorage.setItem("opened", "1");
    new Function(initScript)();
    expect(document.documentElement.classList.contains("is-opening")).toBe(false);
    expect(document.documentElement.classList.contains("intro-css")).toBe(true);
  });

  it("does neither under reduced motion, nor on a slow connection", () => {
    motion(false);
    new Function(initScript)();
    expect(document.documentElement.classList.contains("is-opening")).toBe(false);
    expect(document.documentElement.classList.contains("intro-css")).toBe(false);
    motion(true);
    Object.defineProperty(navigator, "connection", { configurable: true, value: { effectiveType: "3g" } });
    new Function(initScript)();
    expect(document.documentElement.classList.contains("intro-css")).toBe(false);
    Object.defineProperty(navigator, "connection", { configurable: true, value: undefined });
  });

  it("uses the loader, not intro-css, on the first page of a visit", () => {
    motion(true);
    new Function(initScript)();
    expect(document.documentElement.classList.contains("intro-css")).toBe(false);
  });
});
