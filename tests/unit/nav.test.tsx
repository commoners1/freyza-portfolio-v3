import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NavLinks, isActive } from "@/components/layout/nav-links";

vi.mock("next/navigation", () => ({ usePathname: () => "/work/donation-ecosystem" }));

afterEach(cleanup);

describe("navigation", () => {
  it("matches a section and its children only", () => {
    expect(isActive("/work", "/work")).toBe(true);
    expect(isActive("/work/a", "/work")).toBe(true);
    expect(isActive("/workshop", "/work")).toBe(false);
  });

  it("uses plain labels and marks the current section", () => {
    render(<NavLinks />);
    const labels = screen.getAllByRole("link").map((a) => a.textContent);
    expect(labels).toEqual(["01Work", "02Journey", "03Thoughts", "04Lab", "05Contact"]);
    expect(screen.getByRole("link", { name: /work/i }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: /journey/i }).getAttribute("aria-current")).toBeNull();
  });
});
