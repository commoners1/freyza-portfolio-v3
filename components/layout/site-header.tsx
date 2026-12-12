import Link from "next/link";
import { site } from "@/lib/site";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { Vitals } from "./vitals";

export function SiteHeader() {
  return (
    <header className="relative z-40">
      <div className="container-page flex h-18 items-center justify-between gap-4">
        <Link href="/" className="text-[1.35rem] font-bold tracking-[-0.03em]" aria-label={`${site.shortName}, home`}>
          {site.wordmark.slice(0, -1)}
          <span className="text-lime [-webkit-text-stroke:1px_#0f0f0f]">.</span>
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <NavLinks />
        </nav>
        <div className="flex items-center gap-3">
          <Vitals />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
