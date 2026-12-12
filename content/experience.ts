/**
 * Career, education and the personal section, from the CV.
 * Dates are as the CV reports them, with the NOTCH roles corrected: Team Lead
 * Nov 2023–Nov 2025, then Senior Project Web Developer at the same company.
 * Some roles really did overlap, so the timeline draws them as parallel
 * tracks.
 *
 * Only facts the owner has confirmed are published here.
 */

/** "YYYY-MM". */
export type Month = `${number}-${string}`;

/** The arc the journey page tells. */
export type Arc = "Consulting" | "Full-stack" | "International" | "Leadership" | "Engineering";

export type Role = {
  id: string;
  org: string;
  /** Short name for tight spaces (timeline bars, road signs). */
  short: string;
  role: string;
  place?: string;
  arc: Arc;
  start: Month;
  /** Omitted while the role is ongoing. */
  end?: Month;
  /** One plain sentence built only from the CV's experience themes. */
  summary: string;
  themes: string[];
};

/** The timeline is drawn up to this month. Bump it when content is reviewed. */
export const AS_OF: Month = "2026-12";

export const roles: Role[] = [
  {
    id: "ifca",
    org: "IFCA Software Indonesia",
    short: "IFCA",
    role: "Software Consultant",
    arc: "Consulting",
    start: "2019-11",
    end: "2022-12",
    summary: "Working with clients on business software: gathering requirements, training users, migrating data and tracing SQL anomalies to their cause.",
    themes: ["Consulting", "Requirements", "Training", "Data migration", "SQL anomalies", "Business processes"],
  },
  {
    id: "akses-prima",
    org: "PT Akses Prima Indonesia",
    short: "Akses Prima",
    role: "Full-Stack Developer",
    arc: "Full-stack",
    start: "2022-12",
    end: "2023-04",
    summary: "Building across the stack, from requirements to features, and keeping existing systems healthy through maintenance and debugging.",
    themes: ["Full-stack", "Requirements", "Maintenance", "Debugging"],
  },
  {
    id: "cnsg",
    org: "Computer Network Services Group",
    short: "CNSG",
    role: "Senior IT Developer",
    place: "Port Vila, Vanuatu",
    arc: "International",
    start: "2023-04",
    end: "2023-10",
    summary: "Working in Vanuatu on performance, caching, testing and databases, and on the pipeline that takes code to production.",
    themes: ["Performance", "Caching", "Testing", "Databases", "Production pipeline"],
  },
  {
    id: "notch",
    org: "PT Derajat Utama Kreasi (NOTCH)",
    short: "NOTCH",
    role: "Web Developer (Team Lead)",
    arc: "Leadership",
    start: "2023-11",
    end: "2025-11",
    summary: "Leading a team: mentoring, architecture and delivery planning, talking with stakeholders and vendors, and keeping servers, payments and databases reliable.",
    themes: ["Leadership", "Mentoring", "Architecture", "Delivery planning", "Stakeholders", "Reliability", "Payments"],
  },
  {
    id: "notch-senior",
    org: "PT Derajat Utama Kreasi (NOTCH)",
    short: "NOTCH",
    role: "Senior Project Web Developer",
    arc: "Leadership",
    start: "2025-11",
    end: "2026-04",
    summary: "The senior project role at NOTCH that followed the team-lead role.",
    themes: [],
  },
  {
    id: "k-labs",
    org: "PT Kota Digital Nusantara (K-LABS)",
    short: "K-LABS",
    role: "Full-Stack Engineer",
    arc: "Engineering",
    start: "2026-02",
    summary: "Shipping frontend and backend features, debugging, refactoring, optimising queries and reviewing pull requests so regressions do not come back.",
    themes: ["Features", "Debugging", "Refactoring", "Query optimisation", "Code review"],
  },
];

/** Months between two "YYYY-MM" values, counting both ends. */
export function monthSpan(start: Month, end: Month = AS_OF): number {
  const [sy, sm] = start.split("-").map(Number);
  const [ey, em] = end.split("-").map(Number);
  return (ey - sy) * 12 + (em - sm) + 1;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatMonth(m: Month): string {
  const [y, mo] = m.split("-").map(Number);
  return `${MONTHS[mo - 1]} ${y}`;
}

export function formatRange(r: Pick<Role, "start" | "end">): string {
  return `${formatMonth(r.start)} – ${r.end ? formatMonth(r.end) : "Present"}`;
}

/** "3 yrs 2 mos" style length, counting both end months. */
export function formatLength(r: Pick<Role, "start" | "end">): string {
  const total = monthSpan(r.start, r.end);
  const y = Math.floor(total / 12);
  const m = total % 12;
  const parts = [y ? `${y} yr${y > 1 ? "s" : ""}` : "", m ? `${m} mo${m > 1 ? "s" : ""}` : ""];
  return parts.filter(Boolean).join(" ");
}

/**
 * Greedy lane assignment so concurrent roles sit on parallel tracks.
 * A role shares a lane only with roles that ended before it started.
 */
export function assignLanes(list: Role[]): number[] {
  const laneEnds: Month[] = [];
  return list.map((r) => {
    let lane = laneEnds.findIndex((end) => end < r.start);
    if (lane === -1) lane = laneEnds.length;
    laneEnds[lane] = r.end ?? "9999-12";
    return lane;
  });
}

/** One signpost per role for the road, in order of arrival. */
export type Milestone = { year: string; org: string; role: string; place?: string; current?: boolean };

export const milestones: Milestone[] = roles.map((r) => ({ year: r.start.slice(0, 4), org: r.org.includes("(") ? r.short : r.org, role: r.role, place: r.place, current: !r.end }));

export const education = {
  school: "Mercu Buana University",
  degree: "Bachelor of Computer Science",
  major: "Informatics Engineering",
  concentration: "Data Science & Software Engineering",
  date: "2024-08" as Month,
  coursework: ["Calculus", "Algorithms", "Software engineering", "Web & mobile", "Machine learning", "NLP", "Data mining", "Deep learning", "Artificial intelligence"],
};
