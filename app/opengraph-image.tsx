import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const alt = "Freyza Kusuma: software engineer and curious mind";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogCard({ eyebrow: "Freyza Kusuma", title: "I find connections in the seemingly unrelated." });
}
