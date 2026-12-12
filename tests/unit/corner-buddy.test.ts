import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
const { POSES, poseForPath } = await import("@/components/layout/corner-buddy");

describe("corner character", () => {
  it("picks a mood for every section of the site", () => {
    expect(poseForPath("/")).toBe("Intro");
    expect(poseForPath("/work")).toBe("Work");
    expect(poseForPath("/work/notch-erp")).toBe("Work");
    expect(poseForPath("/journey")).toBe("Journey");
    expect(poseForPath("/thoughts/debugging-like-a-detective")).toBe("Thoughts");
    expect(poseForPath("/lab/cipher")).toBe("Curiosity");
    expect(poseForPath("/contact")).toBe("Contact");
    expect(poseForPath("/no-such-page")).toBe("Lost");
  });

  it("gives every mood a short line", () => {
    for (const pose of Object.values(POSES)) expect(pose.say.length).toBeLessThan(14);
  });
});
