import { AS_OF, assignLanes, formatLength, formatMonth, monthSpan, type Role } from "@/content/experience";

/**
 * Concurrent roles as parallel tracks.
 *
 * The bar chart is a picture of the list below it and is hidden from
 * assistive technology; the ordered list carries every fact. Bars sit on a
 * CSS grid of months, so it renders without script and never measures.
 */
export function Timeline({ roles }: { roles: Role[] }) {
  const first = roles[0].start;
  const columns = monthSpan(first, AS_OF);
  const lanes = assignLanes(roles);
  const laneCount = Math.max(...lanes) + 1;
  const firstYear = Number(first.slice(0, 4));
  const lastYear = Number(AS_OF.slice(0, 4));
  // Label each January inside the range; the first partial year gets no label so ticks never collide.
  const years = Array.from({ length: lastYear - firstYear }, (_, i) => firstYear + 1 + i);
  const col = (m: Role["start"]) => monthSpan(first, m);

  return (
    <div>
      <div aria-hidden="true" data-timeline-chart className="hidden md:block">
        <div
          className="relative grid border-b-[3px] border-ink pb-1 font-mono text-xs text-muted"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {years.map((y) => {
            return (
              <span key={y} className="whitespace-nowrap border-l border-rule pl-1.5" style={{ gridColumn: `${col(`${y}-01`)} / span 1`, gridRow: 1 }}>
                {y}
              </span>
            );
          })}
        </div>
        <div
          className="mt-4 grid gap-y-3"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${laneCount}, 3.25rem)` }}
        >
          {roles.map((r, i) => {
            const current = !r.end;
            // Short bars keep only their number; the list below has the full text.
            const span = monthSpan(r.start, r.end ?? AS_OF);
            return (
              <div
                key={r.id}
                data-lane={lanes[i]}
                className={`flex min-w-0 items-center gap-2 overflow-hidden rounded-full border-[3px] border-black px-1.5 text-black ${
                  current ? "bg-lime" : "bg-white"
                }`}
                style={{ gridColumn: `${col(r.start)} / ${col(r.end ?? AS_OF) + 1}`, gridRow: lanes[i] + 1 }}
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-black font-mono text-xs font-semibold text-white">
                  {i + 1}
                </span>
                {span >= 7 ? <span className="truncate text-sm font-semibold">{r.short}</span> : null}
                {current && span >= 18 ? <span className="ml-auto shrink-0 pr-2 font-mono text-xs font-semibold">→ now</span> : null}
              </div>
            );
          })}
        </div>
        <p className="mt-3 font-mono text-xs text-muted">
          Drawn to {formatMonth(AS_OF)}. Bars on separate tracks overlap in time: those roles ran in parallel.
        </p>
      </div>

      <ol className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-label="Roles, oldest first">
        {roles.map((r, i) => (
          <li key={r.id} className="flex flex-col rounded-[1.5rem] border border-rule bg-surface p-6">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-[0.12em] text-muted">
              <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-fill font-semibold text-on-fill">
                {i + 1}
              </span>
              <span>{r.arc}</span>
              {!r.end ? <span className="rounded-full border border-accent px-2 py-0.5 text-accent">Current</span> : null}
            </p>
            <h3 className="mt-4 text-xl font-semibold leading-tight">{r.role}</h3>
            <p className="mt-1">
              {r.org}
              {r.place ? <span className="text-muted">, {r.place}</span> : null}
            </p>
            <p className="mt-2 font-mono text-sm text-muted">
              <time dateTime={r.start}>{formatMonth(r.start)}</time> –{" "}
              {r.end ? (
                <>
                  <time dateTime={r.end}>{formatMonth(r.end)}</time>
                  <span aria-hidden="true"> · </span>
                  <span className="sr-only">, </span>
                  {formatLength(r)}
                </>
              ) : (
                "Present"
              )}
            </p>
            <p className="mt-4 text-muted">{r.summary}</p>
            {r.themes.length ? (
              <ul className="mt-5 flex flex-wrap gap-1.5" aria-label={`Focus at ${r.short}`}>
                {r.themes.map((t) => (
                  <li key={t} className="rounded-full border border-rule px-2.5 py-0.5 font-mono text-xs">
                    {t}
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
