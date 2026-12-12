"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { nav } from "@/lib/site";

type Props = {
  orientation?: "row" | "column";
  onNavigate?: () => void;
};

export function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks({ orientation = "row", onNavigate }: Props) {
  const pathname = usePathname() ?? "/";
  const column = orientation === "column";

  return (
    <ul className={column ? "flex flex-col gap-1" : "flex items-center gap-1"}>
      {nav.map((item, i) => {
        const active = isActive(pathname, item.href);
        return (
          // --i staggers the links rising into the mobile menu.
          <li key={item.href} style={column ? ({ "--i": i } as React.CSSProperties) : undefined}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={[
                "group inline-flex items-baseline gap-1.5 rounded-full transition-colors",
                column ? "display py-2 text-6xl" : "px-3 py-2 font-mono text-[0.8rem]",
                active ? "text-ink" : column ? "text-ink" : "text-muted hover:text-ink",
              ].join(" ")}
            >
              <span className={column ? "font-mono text-sm text-muted" : "text-ink"} aria-hidden="true">
                {item.index}
              </span>
              <span
                className={
                  active
                    ? // In the big mobile menu a 0.4em offset is ~24px, which lands the line on the next item; keep it under the letters there.
                      `underline decoration-lime ${column ? "decoration-[3px] underline-offset-[0.14em]" : "decoration-2 underline-offset-[0.4em]"}`
                    : ""
                }
              >
                {item.label}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
