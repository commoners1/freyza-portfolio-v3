import { describe, expect, it } from "vitest";
import { assignLanes, education, formatLength, formatRange, milestones, roles } from "@/content/experience";
import { interests } from "@/content/interests";
import { featuredProjects, getProject, projects, validateArchitecture } from "@/content/projects";

describe("content", () => {
  it("has eleven case studies with unique slugs and complete sections, three of them featured", () => {
    expect(projects).toHaveLength(11);
    expect(new Set(projects.map((p) => p.slug)).size).toBe(11);
    for (const p of projects) {
      expect(p.problem.length).toBeGreaterThan(40);
      expect(p.built.length).toBeGreaterThan(0);
      expect(p.architecture.nodes.length).toBeGreaterThanOrEqual(2);
      expect(validateArchitecture(p.architecture)).toEqual([]);
      // Every case says where to check it, or why there is nothing to check.
      expect(Boolean(p.link) || Boolean(p.noLink) || p.slug === "notch-erp" || p.slug === "salesforce-middleware").toBe(true);
    }
    // The flagship cases keep their full write-up.
    expect(featuredProjects.map((p) => p.slug)).toEqual(["donation-ecosystem", "notch-erp", "salesforce-middleware"]);
    for (const p of featuredProjects) {
      expect(p.hard.length).toBeGreaterThan(0);
      expect(p.architecture.nodes.length).toBeGreaterThanOrEqual(4);
    }
    expect(getProject("notch-erp")?.title).toBe("An ERP That Knows Who Showed Up");
    expect(getProject("nope")).toBeUndefined();
  });

  it("links only approved source repositories", () => {
    // Adding a repository link means adding it here on purpose.
    const approved = [
      "https://github.com/08freyza/johnlawfirm",
      "https://github.com/08freyza/sudsnsparkles",
      "https://github.com/commoners1/freyku-ai-chatbot",
    ];
    const repos = projects.flatMap((p) => (p.link?.href.includes("github.com") ? [p.link.href] : []));
    expect(repos.sort()).toEqual(approved);
  });

  it("publishes no unverified numbers in case studies", () => {
    for (const p of projects) {
      const text = [p.summary, p.problem, ...p.built, ...p.hard.map((h) => h.body), p.note].join(" ");
      expect(text, p.slug).not.toMatch(/\d+\s?%/);
    }
  });

  it("rejects broken architecture graphs", () => {
    const node = { label: "x", layer: 0, responsibility: "r", technology: "t" };
    const errors = validateArchitecture({
      nodes: [{ id: "a", ...node }, { id: "a", ...node }, { id: "lonely", ...node }],
      edges: [{ source: "a", target: "ghost", label: "?" }],
      description: "",
      illustrative: true,
    }).join("\n");
    expect(errors).toContain('duplicate node "a"');
    expect(errors).toContain('unknown node "ghost"');
    expect(errors).toContain('node "lonely" has no edges');
  });

  it("lists milestones in chronological order with four-digit years", () => {
    const years = milestones.map((m) => Number(m.year));
    expect(years.every((y) => y >= 2019 && y <= 2026)).toBe(true);
    expect([...years].sort((a, b) => a - b)).toEqual(years);
  });

  it("keeps CV roles in start order with valid month ranges", () => {
    const starts = roles.map((r) => r.start);
    expect([...starts].sort()).toEqual(starts);
    for (const r of roles) {
      expect(r.start).toMatch(/^20\d\d-(0[1-9]|1[0-2])$/);
      if (r.end) expect(r.end >= r.start, r.id).toBe(true);
    }
    expect(roles.filter((r) => !r.end).map((r) => r.id)).toEqual(["k-labs"]);
  });

  it("puts concurrent roles on parallel tracks", () => {
    const lanes = assignLanes(roles);
    roles.forEach((a, i) =>
      roles.forEach((b, j) => {
        if (i >= j || lanes[i] !== lanes[j]) return;
        const aEnd = a.end ?? "9999-12";
        const bEnd = b.end ?? "9999-12";
        expect(aEnd < b.start || bEnd < a.start, `${a.id} vs ${b.id}`).toBe(true);
      }),
    );
    expect(new Set(lanes).size).toBeGreaterThan(1);
  });

  it("formats dates and lengths from the CV", () => {
    const ifca = roles[0];
    expect(formatRange(ifca)).toBe("Nov 2019 – Dec 2022");
    expect(formatLength(ifca)).toBe("3 yrs 2 mos");
    expect(formatLength({ start: "2023-04", end: "2023-10" })).toBe("7 mos");
    expect(formatRange({ start: "2026-02" })).toBe("Feb 2026 – Present");
  });

  it("publishes nothing the owner has not confirmed", () => {
    const text = JSON.stringify({ roles, education });
    expect(text).not.toMatch(/GPA|3\.8\d|Imam|A1|B1|BNSP|Oracle/);
  });

  it("has exactly the six constellation topics", () => {
    expect(interests.map((i) => i.id)).toEqual(["engineering", "deduction", "human-nature", "music", "discovery", "purpose"]);
  });
});
