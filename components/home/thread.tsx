"use client";

import { useRef } from "react";
import { MOTION_OK, ScrollTrigger, gsap, useGSAP, whenIdle } from "@/components/motion/gsap";
import { type Pt, type Seg, walk } from "@/components/home/thread-path";

const NS = "http://www.w3.org/2000/svg";

/**
 * Layout box of `el` inside `root` (its offset parent chain), ignoring transforms: the name may still be
 * rising in when the thread is built, and its on-screen box would put the whole path too low.
 */
function layoutBox(el: HTMLElement, root: HTMLElement): { l: number; t: number; w: number; h: number } {
  let l = 0;
  let t = 0;
  let cur: HTMLElement | null = el;
  while (cur && cur !== root) {
    l += cur.offsetLeft;
    t += cur.offsetTop;
    cur = cur.offsetParent as HTMLElement | null;
  }
  if (cur !== root) {
    // Not laid out inside root (should not happen): fall back to what is on screen.
    const b = el.getBoundingClientRect();
    const r = root.getBoundingClientRect();
    return { l: b.left - r.left, t: b.top - r.top, w: b.width, h: b.height };
  }
  return { l, t, w: el.offsetWidth, h: el.offsetHeight };
}

/**
 * Left and width of one letter of `front`, in px from its left edge, ignoring transforms: once the intro
 * has split the name, each letter is its own (animated, maybe rotated) element, so its layout box is used;
 * unsplit, the text itself is measured.
 */
function letterBox(front: HTMLElement, box: DOMRect, node: Node, i: number, range: Range): [number, number] {
  const el = node.parentElement;
  if (el && el !== front && node.textContent?.trim().length === 1) {
    let left = 0;
    for (let cur: HTMLElement | null = el; cur && cur !== front; cur = cur.offsetParent as HTMLElement | null) left += cur.offsetLeft;
    return [left, el.offsetWidth];
  }
  range.setStart(node, i);
  range.setEnd(node, i + 1);
  const r = range.getBoundingClientRect();
  return [r.left - box.left, r.width];
}

/**
 * The thread weaves through the name: [data-thread-front] is an exact copy of it above the thread, and
 * this masks the copy down to the letters listed in that attribute (by index), so the line runs under
 * those and over the rest. Letters sit side by side, so vertical strips are enough. Measured from the
 * copy's own text, so it holds whether or not the letters have been split for the intro.
 */
function maskFront(root: Element) {
  const front = root.querySelector<HTMLElement>("[data-thread-front]");
  if (!front) return;
  const wanted = new Set((front.dataset.threadFront ?? "").split(",").map(Number));
  const box = front.getBoundingClientRect();
  const strips: string[] = [];
  let index = 0;
  const walker = document.createTreeWalker(front, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? "";
    for (let i = 0; i < text.length; i++) {
      if (/\s/.test(text[i])) continue;
      if (wanted.has(index)) {
        const [l, w] = letterBox(front, box, node, i, range);
        strips.push(`transparent ${l}px, #000 ${l}px, #000 ${l + w}px, transparent ${l + w}px`);
      }
      index++;
    }
  }
  const mask = strips.length ? `linear-gradient(to right, ${strips.join(", ")})` : "linear-gradient(transparent, transparent)";
  front.style.maskImage = mask;
  front.style.setProperty("-webkit-mask-image", mask);
}

/**
 * The Unseen Connection, made visible: one green line that loops
 * through the wordmark ([data-thread-hero]) and then runs down the page
 * gutter through every chapter node ([data-thread-node]). The path is built
 * from the live layout and rebuilt on every ScrollTrigger refresh (resize,
 * fonts, pinning). It draws itself as you scroll; with reduced motion it is
 * simply drawn. Decorative, so hidden from assistive technology.
 */
export function Thread() {
  const svgRef = useRef<SVGSVGElement>(null);

  useGSAP(() => {
    const svg = svgRef.current;
    const root = svg?.parentElement;
    if (!svg || !root) return;
    const [outline, line] = svg.querySelectorAll("path");
    const nodesGroup = svg.querySelector("g")!;
    const motion = window.matchMedia(MOTION_OK).matches;

    let heroLen = 0;
    let samples: Pt[] = []; // [length along path, y]
    let introDone = !motion;

    const build = () => {
      const box = root.getBoundingClientRect();
      const hero = root.querySelector<HTMLElement>("[data-thread-hero]");
      const nodeEls = [...root.querySelectorAll("[data-thread-node]")];
      if (!hero || nodeEls.length === 0) return;
      maskFront(root);
      const W = root.clientWidth;
      const H = root.scrollHeight;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.style.width = `${W}px`;
      svg.style.height = `${H}px`;

      const r = layoutBox(hero, root);
      const P = (fx: number, fy: number): Pt => [r.l + r.w * fx, r.t + r.h * fy];
      const nodes = nodeEls.map((n): Pt => {
        const q = n.getBoundingClientRect();
        return [q.left - box.left + q.width / 2, q.top - box.top + q.height / 2];
      });
      const g = nodes[0][0];
      const entry: Pt = [g, r.t + r.h + 110];

      // The path as cubic segments, so it can be measured in plain maths below.
      const start: Pt = [W + 20, r.t - 70];
      const segs: Seg[] = [
        [[W - 60, r.t - 40], P(0.97, 0.02), P(0.86, 0.36)],
        [P(0.77, 0.72), P(0.56, 0.88), P(0.57, 0.46)],
        [P(0.58, 0.04), P(0.75, 0.16), P(0.69, 0.56)],
        [P(0.63, 0.98), P(0.37, 0.98), P(0.31, 0.42)],
        [P(0.26, -0.12), P(0.05, -0.02), P(0.06, 0.6)],
        // Leaves the F and bends into the gutter, clear of the role line and the intro text below.
        [P(0.05, 1.0), [g - 12, r.t + r.h + 10], entry],
      ];
      const heroSegs = segs.length;
      let prev = entry;
      for (const n of nodes) {
        const dy = n[1] - prev[1];
        segs.push([[prev[0] + 22, prev[1] + dy * 0.4], [n[0] - 22, n[1] - dy * 0.4], n]);
        prev = n;
      }
      segs.push([[prev[0] - 26, prev[1] + 90], [prev[0] + 30, prev[1] + 120], [prev[0] + 14, prev[1] + 56]]);
      const d = `M ${start[0]} ${start[1]}` + segs.map(([a, b2, e]) => ` C ${a[0]} ${a[1]} ${b2[0]} ${b2[1]} ${e[0]} ${e[1]}`).join("");
      outline.setAttribute("d", d);
      line.setAttribute("d", d);

      // Length along the path against height, for drawing it to the scroll position. Asking the browser
      // (getPointAtLength) re-walks the path on every call, which cost ~300 ms on a slow phone each time
      // the layout refreshed; walking the curves here is a fraction of a millisecond. The result is
      // scaled to the browser's own total length so the drawn length matches exactly.
      const walked = walk(start, segs, heroSegs);
      const scale = line.getTotalLength() / walked.total;
      heroLen = walked.heroLen * scale;
      samples = walked.samples.map(([L, y]) => [L * scale, y]);
      samples.push([walked.total * scale, Number.POSITIVE_INFINITY]);

      const heroNodes = [P(0.86, 0.36), P(0.57, 0.46), P(0.31, 0.42)];
      nodesGroup.replaceChildren(
        ...[...heroNodes.map((p) => [p, true] as const), ...nodes.map((p) => [p, false] as const)].map(([p, isHero]) => {
          const dot = document.createElementNS(NS, "circle");
          dot.setAttribute("cx", String(p[0]));
          dot.setAttribute("cy", String(p[1]));
          dot.setAttribute("r", isHero ? "7" : "8");
          dot.dataset.y = isHero ? "-1" : String(p[1]);
          return dot;
        }),
      );
      update(true);
    };

    const update = (instant = false) => {
      const dots = [...nodesGroup.children] as SVGCircleElement[];
      if (!motion) {
        gsap.set([outline, line], { drawSVG: "100%" });
        dots.forEach((dot) => dot.classList.add("is-lit"));
        return;
      }
      if (!introDone) return;
      const target = window.scrollY - (root.getBoundingClientRect().top + window.scrollY) + window.innerHeight * 0.62;
      const hit = samples.find((s) => s[1] >= target) ?? samples[samples.length - 1];
      const len = Math.max(heroLen, hit[0]);
      gsap.to([outline, line], { drawSVG: `0 ${len}`, duration: instant ? 0 : 0.5, ease: "power2.out", overwrite: true });
      dots.forEach((dot) => dot.classList.toggle("is-lit", Number(dot.dataset.y) <= target));
    };

    // Built when the browser is idle: measuring the page and
    // sampling the path is the heaviest setup on the home page.
    let ctx: gsap.Context | undefined;
    let tracker: ScrollTrigger | undefined;
    const cancel = whenIdle(() => {
      ctx = gsap.context(() => {
        if (motion) gsap.set([outline, line], { drawSVG: "0 0" });
        build();
        ScrollTrigger.addEventListener("refresh", build);
        tracker = ScrollTrigger.create({ start: 0, end: "max", onUpdate: () => update() });
        if (motion) {
          gsap.fromTo(
            [outline, line],
            { drawSVG: "0 0" },
            {
              drawSVG: `0 ${heroLen}`,
              duration: 2.4,
              ease: "power2.inOut",
              delay: 0.2,
              onComplete: () => {
                introDone = true;
                update();
              },
            },
          );
        }
      });
    });
    return () => {
      cancel();
      ScrollTrigger.removeEventListener("refresh", build);
      tracker?.kill();
      ctx?.revert();
    };
  });

  return (
    <svg ref={svgRef} aria-hidden="true" focusable="false" className="thread pointer-events-none absolute left-0 top-0 z-10 overflow-visible">
      <path fill="none" stroke="#0F0F0F" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <path fill="none" stroke="#C7FF2E" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <g />
    </svg>
  );
}
