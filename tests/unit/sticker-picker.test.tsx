import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StickerPicker } from "@/components/home/sticker-picker";
import { site } from "@/lib/site";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("StickerPicker (contact)", () => {
  it("offers three choices, none picked at first", () => {
    render(<StickerPicker />);
    const buttons = ["Hire me", "Just say hi", "Talk tech"].map((name) => screen.getByRole("button", { name }));
    expect(screen.getAllByRole("button")).toHaveLength(3);
    expect(buttons.every((b) => b.getAttribute("aria-pressed") === "false")).toBe(true);
    expect(screen.getByText(/pick one/i)).toBeTruthy();
  });

  it("picking one shows an opener, a copy button, the LinkedIn link and an email link", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    render(<StickerPicker />);
    await userEvent.click(screen.getByRole("button", { name: "Hire me" }));
    expect(screen.getByRole("button", { name: "Hire me" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText(/I'm hiring for a \[role\]/)).toBeTruthy();
    expect(screen.getByRole("link", { name: /linkedin/i }).getAttribute("href")).toBe(site.linkedin);
    const mail = screen.getByRole("link", { name: /email it instead/i }).getAttribute("href")!;
    expect(mail.startsWith(`mailto:${site.email}?body=`)).toBe(true);
    expect(decodeURIComponent(mail.split("?body=")[1])).toContain("I'm hiring");

    await userEvent.click(screen.getByRole("button", { name: /copy the opener/i }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("I'm hiring"));
    expect(await screen.findByRole("button", { name: /copied/i })).toBeTruthy();
  });

  it("announces changes politely", () => {
    render(<StickerPicker />);
    expect(screen.getByText(/pick one/i).closest("[aria-live]")?.getAttribute("aria-live")).toBe("polite");
  });
});
