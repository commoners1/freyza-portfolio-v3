import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Timeline } from "@/components/journey/timeline";
import { roles } from "@/content/experience";

describe("Timeline", () => {
  it("lists every role with its dates as accessible text", () => {
    render(<Timeline roles={roles} />);
    const list = screen.getByRole("list", { name: "Roles, oldest first" });
    const items = within(list).getAllByRole("listitem").filter((li) => li.parentElement === list);
    expect(items).toHaveLength(roles.length);
    expect(within(items[0]).getByRole("heading", { name: "Software Consultant" })).toBeTruthy();
    expect(items[0].textContent).toContain("Nov 2019");
    expect(items[0].textContent).toContain("Dec 2022");
    expect(within(items[5]).getByText("Current")).toBeTruthy();
  });

  it("hides the bar chart from assistive technology and draws concurrent roles on separate lanes", () => {
    const { container } = render(<Timeline roles={roles} />);
    const chart = container.querySelector("[data-timeline-chart]")!;
    expect(chart.getAttribute("aria-hidden")).toBe("true");
    const lanes = [...chart.querySelectorAll("[data-lane]")].map((el) => el.getAttribute("data-lane"));
    expect(lanes).toHaveLength(roles.length);
    const notch = lanes[roles.findIndex((r) => r.id === "notch-senior")];
    const klabs = lanes[roles.findIndex((r) => r.id === "k-labs")];
    expect(notch).not.toBe(klabs);
  });
});
