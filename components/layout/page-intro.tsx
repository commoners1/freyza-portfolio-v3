import type { ReactNode } from "react";

type Props = { index: string; eyebrow: string; title: string; children?: ReactNode };

export function PageIntro({ index, eyebrow, title, children }: Props) {
  return (
    <header className="container-page pb-12 pt-10 md:pt-16">
      <p className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-muted">
        <span aria-hidden="true" className="size-2 rounded-full border-2 border-black bg-lime" />
        <span aria-hidden="true">{index} ·</span> {eyebrow}
      </p>
      <h1 className="display mt-5 max-w-5xl text-balance text-[clamp(3.5rem,9vw,8.5rem)] hyphens-auto [overflow-wrap:break-word]">{title}</h1>
      {children ? <div className="mt-6 max-w-2xl text-lg text-muted">{children}</div> : null}
    </header>
  );
}

/** Honest placeholder for sections scheduled in a later milestone. */
export function InProgress({ milestone }: { milestone: string }) {
  return (
    <div className="container-page py-16">
      <p className="max-w-xl rounded-2xl border border-rule bg-surface p-5 font-mono text-sm text-muted">
        This section is being written ({milestone}). Nothing here is final yet.
      </p>
    </div>
  );
}
