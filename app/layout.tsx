import type { Metadata, Viewport } from "next";
import { Anton, Geist, Geist_Mono } from "next/font/google";
import { CornerBuddy } from "@/components/layout/corner-buddy";
import { Curtain } from "@/components/layout/curtain";
import { Opener } from "@/components/layout/opener";
import { LoopPauser } from "@/components/motion/loop-pauser";
import { PillNav } from "@/components/layout/pill-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { isPreview, site } from "@/lib/site";
import { initScript } from "@/lib/theme/script";
import { themeCss, tokens } from "@/lib/theme/tokens";
import "./globals.css";

const anton = Anton({ variable: "--font-anton", subsets: ["latin"], weight: "400" });
const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.displayName} — ${site.role}`, template: `%s — ${site.shortName}` },
  description: site.description,
  applicationName: site.displayName,
  authors: [{ name: site.displayName, url: site.linkedin }],
  openGraph: { type: "website", siteName: site.displayName, locale: "en_GB" },
  twitter: { card: "summary_large_image" },
  // Preview builds must never be indexed.
  robots: isPreview() ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = {
  themeColor: tokens.dark.background,
  // Draw edge to edge, so iOS 26 Safari lets the loader and page curtain run
  // under its floating toolbar. Fixed UI and page padding respect the safe areas.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // The inline script adds the `js` class before hydration.
      suppressHydrationWarning
      className={`${anton.variable} ${geist.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
        <style dangerouslySetInnerHTML={{ __html: themeCss() }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteFooter />
        <PillNav />
        <CornerBuddy />
        <Curtain />
        <Opener />
        <LoopPauser />
      </body>
    </html>
  );
}
