import Link from "next/link";
import { nav, site } from "@/lib/site";
import { tone, WaveEdge } from "./tone";

export function SiteFooter() {
  return (
    <footer {...tone("white")} className="relative mt-auto">
      <WaveEdge />
      <div className="container-page grid gap-10 pb-32 pt-14 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="display text-[clamp(3rem,8vw,7rem)]">{site.tagline}</p>
        </div>
        <nav aria-label="Footer" className="md:col-span-2">
          <ul className="space-y-1.5 font-mono text-sm">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="font-mono text-sm md:col-span-3">
          <ul className="space-y-2">
            <li>
              <a href={site.linkedin} className="link" rel="me noopener noreferrer" target="_blank">
                LinkedIn<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href={site.github} className="link" rel="me noopener noreferrer" target="_blank">
                GitHub<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="link">
                Email
              </a>
            </li>
          </ul>
          <p className="mt-6 text-xs text-muted">
            © {site.copyrightYear} {site.displayName}
          </p>
          <p className="mt-1 text-xs text-muted">Drawn and built by hand.</p>
          {/* The cipher's symbolic clue: a quiet way into the cipher. Never a gate; the Lab links it too. */}
          <Link href="/lab/cipher" className="mt-6 inline-block text-xs tracking-[0.2em] text-muted hover:text-accent">
            {/* The visible numbers stay part of the name, so voice control can say what it sees (WCAG 2.5.3). */}
            <span className="sr-only">A cipher to crack, in the lab: </span>
            16 · 1 · 20 · 20 · 5 · 18 · 14
          </Link>
        </div>
      </div>
    </footer>
  );
}
