import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { brand } from "@/lib/theme/tokens";

/** Shared social card (1200×630): the site's look, built from the brand palette and Anton (OFL, assets/fonts). */
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const anton = readFile(join(process.cwd(), "assets/fonts/Anton-Regular.ttf"));

export async function ogCard({ eyebrow, title }: { eyebrow: string; title: string }) {
  const fontSize = title.length > 48 ? 84 : title.length > 28 ? 104 : 132;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: brand.black,
          backgroundImage: `linear-gradient(${brand.charcoal} 1px, transparent 1px), linear-gradient(90deg, ${brand.charcoal} 1px, transparent 1px)`,
          backgroundSize: "64px 64px",
          color: brand.white,
          fontFamily: "Anton",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 30, letterSpacing: 3, textTransform: "uppercase" }}>
          <div style={{ width: 22, height: 22, borderRadius: 999, background: brand.green, border: `4px solid ${brand.white}` }} />
          <span style={{ color: brand.gray }}>{eyebrow}</span>
        </div>
        <div style={{ display: "flex", fontSize, lineHeight: 0.92, textTransform: "uppercase", maxWidth: 1000 }}>{title}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <span style={{ fontSize: 40 }}>
            freyza<span style={{ color: brand.green }}>.</span>
          </span>
          <span
            style={{
              display: "flex",
              fontSize: 26,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: brand.black,
              background: brand.green,
              border: `4px solid ${brand.white}`,
              borderRadius: 999,
              padding: "8px 26px",
            }}
          >
            Software engineer · curious mind
          </span>
        </div>
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Anton", data: await anton, style: "normal", weight: 400 }] },
  );
}
