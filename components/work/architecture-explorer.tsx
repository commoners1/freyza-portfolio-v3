"use client";

import { useId, useState } from "react";
import type { Architecture } from "@/content/projects";

/**
 * Pick a part of the system to see what it does, what it is built with
 * and what it talks to. Nodes are real buttons (aria-pressed); the details
 * panel is a polite live region. The whole graph is also written out as text
 * in a <details>, which works without JavaScript.
 */
export function ArchitectureExplorer({ architecture }: { architecture: Architecture }) {
  const { nodes, edges } = architecture;
  const [selectedId, setSelectedId] = useState(nodes.find((n) => n.layer === 2)?.id ?? nodes[0].id);
  const panelId = `${useId()}-panel`;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const selected = byId.get(selectedId)!;
  const layers = Array.from({ length: Math.max(...nodes.map((n) => n.layer)) + 1 }, (_, i) => nodes.filter((n) => n.layer === i));
  const links = edges.filter((e) => e.source === selectedId || e.target === selectedId);
  const neighbours = new Set(links.flatMap((e) => [e.source, e.target]));

  return (
    <div>
      <div data-arch-diagram className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {layers.map((layer, li) => (
            <div key={li} className="contents">
              {li > 0 ? (
                <span aria-hidden="true" className="self-center font-mono text-xl text-muted max-lg:rotate-90">
                  →
                </span>
              ) : null}
              <ul className="flex flex-col gap-3 lg:min-w-0 lg:flex-1" aria-label={`Layer ${li + 1}`}>
                {layer.map((n) => {
                  const isSelected = n.id === selectedId;
                  const isNeighbour = !isSelected && neighbours.has(n.id);
                  return (
                    <li key={n.id}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        aria-controls={panelId}
                        onClick={() => setSelectedId(n.id)}
                        className={`flex min-h-20 w-full flex-col items-start justify-center rounded-2xl border-[3px] border-black px-4 py-3 text-left text-black transition-[transform,background-color] duration-150 hover:-translate-y-0.5 ${
                          isSelected ? "bg-lime" : "bg-white"
                        } ${isNeighbour ? "outline-dashed outline-[3px] outline-offset-[3px] outline-accent" : ""}`}
                      >
                        <span className="font-semibold leading-tight">{n.label}</span>
                        <span className="mt-1 font-mono text-xs text-[#454545]">{n.technology}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
      </div>
      <p className="mt-3 font-mono text-xs text-muted">
        Illustrative: a simplified picture of the system&apos;s boundaries, not its real topology. {architecture.description} Pick a box to see
        what it does; dashed outlines mark what it talks to.
      </p>

      <div id={panelId} aria-live="polite" className="mt-6 grid gap-6 rounded-[1.5rem] border border-rule bg-surface p-6 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Selected</p>
          <h3 className="display mt-2 text-[clamp(2rem,4vw,3rem)]">{selected.label}</h3>
          <p className="mt-1 font-mono text-sm text-muted">{selected.technology}</p>
          <p className="mt-4 text-lg">{selected.responsibility}</p>
        </div>
        <div className="md:col-span-7">
          <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Talks to</h4>
          <ul className="mt-3 space-y-2">
            {links.map((e) => {
              const out = e.source === selectedId;
              const other = byId.get(out ? e.target : e.source)!;
              return (
                <li key={`${e.source}-${e.target}`} className="flex gap-3">
                  <span aria-hidden="true" className="font-mono text-accent">
                    {out ? "→" : "←"}
                  </span>
                  <span>
                    <span className="font-semibold">{other.label}</span>
                    <span className="text-muted">: {e.label}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          {selected.note ? (
            <>
              <h4 className="mt-6 font-mono text-xs uppercase tracking-[0.14em] text-muted">Worth knowing</h4>
              <p className="mt-2 border-l-4 border-lime pl-4">{selected.note}</p>
            </>
          ) : null}
        </div>
      </div>

      <details className="mt-4 rounded-2xl border border-rule p-4">
        <summary className="cursor-pointer font-mono text-sm">The whole system as text</summary>
        <ul className="mt-4 space-y-3">
          {nodes.map((n) => (
            <li key={n.id}>
              <span className="font-semibold">{n.label}</span> <span className="font-mono text-xs text-muted">({n.technology})</span>:{" "}
              {n.responsibility}
            </li>
          ))}
        </ul>
        <h4 className="mt-5 font-mono text-xs uppercase tracking-[0.14em] text-muted">Connections</h4>
        <ol className="mt-3 list-decimal space-y-1 pl-5">
          {edges.map((e) => (
            <li key={`${e.source}-${e.target}`}>
              {byId.get(e.source)!.label} → {byId.get(e.target)!.label}: {e.label}
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}
