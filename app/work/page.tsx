import type { Metadata } from "next";
import { Band } from "@/components/layout/tone";
import { PageIntro } from "@/components/layout/page-intro";
import { ProjectStack } from "@/components/work/project-stack";
import { projects } from "@/content/projects";

export const metadata: Metadata = {
  title: "Work",
  description: "Engineering case studies: a donation platform, an internal ERP and a Salesforce sync, from problem to system shape.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <div data-ends="white">
      <PageIntro index="01" eyebrow="Selected work" title="Complex problems. Meaningful solutions.">
        Engineering case studies: the problem, how the system is shaped, and the hard parts.
      </PageIntro>
      <Band tone="white">
        <div className="container-page py-[clamp(4rem,8vw,6.5rem)]">
          <ProjectStack projects={projects} headingLevel={2} />
        </div>
      </Band>
    </div>
  );
}
