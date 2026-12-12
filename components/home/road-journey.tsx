"use client";

import { useRef, type ReactNode } from "react";
import { Car } from "@/components/art/car";
import { MOTION_OK, gsap, realignToHash, useGSAP, whenIdle } from "@/components/motion/gsap";
import type { Milestone } from "@/content/experience";

/** Phones: below Tailwind's md breakpoint, where the road plays unpinned. */
const PHONE = "(max-width: 47.99rem)";

/**
 * The journey: the section pins and your scroll drives the car across
 * the screen, past a signpost per role, while the road slides under it. On
 * phones it plays as the section scrolls past, unpinned: iOS Safari tints its
 * toolbar from pinned (fixed) layers at the screen's edge and keeps the
 * colour. Without script or with reduced motion it is a plain
 * horizontally scrollable strip (keyboard-focusable), and the signs are an
 * ordered list either way.
 */
export function RoadJourney({ milestones, label, children }: { milestones: Milestone[]; label: string; children?: ReactNode }) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // The road is below the fold: pin it once the browser is idle.
      const mm = gsap.matchMedia();
      const cancel = whenIdle(() => mm.add({ ok: MOTION_OK, phone: PHONE }, (context) => {
        if (!context.conditions?.ok) return;
        const phone = Boolean(context.conditions.phone);
        const pin = sectionRef.current!;
        const world = pin.querySelector<HTMLElement>(".road-world")!;
        const track = pin.querySelector<HTMLElement>(".road-track")!;
        const car = pin.querySelector<HTMLElement>(".road-car")!;
        const body = car.querySelector<HTMLElement>(".road-car-body")!;
        const wheels = car.querySelectorAll("[data-car-wheel]");
        const speed = car.querySelector("[data-car-speed]");
        const clamp = gsap.utils.clamp(-4, 4);
        const signs = track.querySelectorAll<HTMLElement>(".road-sign");
        const last = signs[signs.length - 1];
        // Stop when the last sign stands fully on screen, a little in from the right edge.
        const distance = () =>
          last ? Math.max(0, last.offsetLeft + last.offsetWidth - window.innerWidth * 0.9) : Math.max(0, track.offsetWidth - window.innerWidth * 0.7);
        // The car drives across the screen while the road scrolls under it, passes the last sign, and leaves to the right.
        const drive = () => window.innerWidth - car.offsetLeft + 24;

        world.classList.add("is-pinned");
        world.removeAttribute("tabindex");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: pin,
            ...(phone ? { start: "top 85%", end: "bottom 15%" } : { pin: true, start: "top top", end: () => `+=${distance()}` }),
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate(self) {
              const v = self.getVelocity();
              gsap.set(wheels, { rotation: self.progress * 3600, transformOrigin: "50% 50%" });
              gsap.to(body, { rotate: clamp(-v / 450), duration: 0.35, overwrite: "auto" });
              gsap.to(speed, { opacity: Math.min(1, Math.abs(v) / 1400), duration: 0.3, overwrite: "auto" });
            },
          },
        });
        tl.to(track, { x: () => -distance() }, 0).to(car, { x: () => drive() }, 0);
        // The pin spacer just grew the page: put a #anchor visit back where it belongs.
        realignToHash();
        return () => {
          world.classList.remove("is-pinned");
          world.setAttribute("tabindex", "0");
        };
      }));
      return () => {
        cancel();
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  return (
    <div ref={sectionRef} className="relative flex h-svh min-h-[36rem] flex-col pt-[clamp(2rem,7vh,5.5rem)]">
      {children}
      <div className="road-world flex-1" tabIndex={0} role="region" aria-label={label}>
        <div className="road-track">
          <div aria-hidden="true" className="road-strip" />
          <ol>
          {milestones.map((m, i) => (
            <li key={`${m.year}-${m.org}`} className="road-sign" style={{ left: `${10 + (i * 78) / Math.max(1, milestones.length - 1)}%` }}>
              <div className="road-card min-w-[13rem] rounded-[18px] border-[3px] border-black bg-white px-[1.1rem] pb-4 pt-3 text-black">
                <p className="display text-[3.4rem] leading-[0.9]">{m.year}</p>
                <p className="mt-2 text-[0.95rem] font-semibold leading-tight">{m.org}</p>
                <p className="mt-1 font-mono text-xs text-[#454545]">
                  {m.role}
                  {m.place ? `, ${m.place}` : ""}
                </p>
                {m.current ? (
                  <p className="mt-2.5 inline-block rounded-full border-2 border-black bg-lime px-2.5 py-0.5 font-mono text-xs font-semibold">
                    → now
                  </p>
                ) : null}
              </div>
              <div className="road-post" aria-hidden="true" />
            </li>
          ))}
          </ol>
        </div>
        <div className="road-car text-ink">
          <div className="road-car-body">
            <Car className="block w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
