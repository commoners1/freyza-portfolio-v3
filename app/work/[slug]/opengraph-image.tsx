import { getProject, projects } from "@/content/projects";
import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const alt = "Case study by Freyza Kusuma";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const project = getProject((await params).slug);
  return ogCard({ eyebrow: `Case study · ${project?.context ?? "Work"}`, title: project?.title ?? "Selected work" });
}
