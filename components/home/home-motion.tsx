"use client";

import { MOTION_OK, ScrollTrigger, SplitText, gsap, useGSAP, whenIdle } from "@/components/motion/gsap";
import { LIFTING_EVENT } from "@/lib/theme/script";

/**
 * Page-level motion for the home page, driven by data attributes so the
 * markup stays server-rendered:
 * - [data-intro="chars|pop|card|rise"]: hero entrance (hidden by CSS until here).
 * - [data-scramble]: text scrambles into its own content.
 * - [data-split]: headings reveal line by line when scrolled to.
 * - [data-stagger]: children pop in when the group is scrolled to.
 * The hero intro runs at once (or as the opening loader lifts); the scroll reveals (all below the fold) are
 * set up when the browser is idle, to keep hydration short.
 */
/** The loader slides up over 750ms and uncovers the hero, at the top, last: start rising just before. */
const LIFT_LEAD_S = 0.6;

export function HomeMotion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    // `lead` (seconds) delays the entrance; `underLoader`: the loader still covers the hero, which is
    // drawn beneath it (so the browser counts it as painted at once, for LCP) rather than hidden.
    const intro = (lead = 0, underLoader = false) => mm.add(MOTION_OK, () => {
      const q = <T extends Element>(s: string) => gsap.utils.toArray<T>(s);
      // On a slow start the CSS fallback has already shown the hero; replaying the entrance now
      // would make it blink out and back in. Leave it as it is.
      const alreadyShown =
        !underLoader && q<HTMLElement>("[data-intro]").some((el) => getComputedStyle(el).visibility === "visible");
      gsap.set("[data-intro]", { visibility: "visible" });
      // A later page load in the visit: the CSS entrance is already playing (see `intro-css`).
      if (alreadyShown || document.documentElement.classList.contains("intro-css")) return;

      // Split letters are inline blocks, which screen readers spell out ("F r e y z a"), and SplitText's
      // default aria-label on a plain span is ignored. So the letters are hidden from them and the word
      // is given back once, as screen-reader-only text just before it.
      const spoken: HTMLElement[] = [];
      for (const el of q<HTMLElement>('[data-intro="chars"]')) {
        // The thread's front copy of the name is decorative: it gets the same entrance, but no spoken word.
        if (!el.closest('[aria-hidden="true"]')) {
          const word = document.createElement("span");
          word.className = "sr-only";
          word.textContent = el.textContent;
          el.before(word);
          spoken.push(word);
        }
        SplitText.create(el, {
          type: "chars",
          mask: "chars",
          aria: "hidden",
          autoSplit: true,
          onSplit: (s) => gsap.from(s.chars, { yPercent: 115, rotate: 6, duration: 1.15, ease: "expo.out", stagger: 0.06, delay: lead + 0.1 }),
        });
      }
      gsap.from('[data-intro="rise"]', { y: 40, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.1, delay: lead + 0.45 });
      gsap.from('[data-intro="card"]', { clipPath: "inset(100% 0 0 0 round 28px)", duration: 1.2, ease: "expo.inOut", delay: lead + 0.3 });
      gsap.from('[data-intro="pop"]', { scale: 0, rotate: -90, duration: 1, ease: "back.out(2)", stagger: 0.2, delay: lead + 1 });

      for (const el of q<HTMLElement>("[data-scramble]")) {
        gsap.to(el, {
          duration: 1.8,
          delay: lead + 0.4,
          scrambleText: { text: el.textContent ?? "", chars: "01/<>{}_#", speed: 0.5, revealDelay: 0.4 },
        });
      }
      // Reverting restores the split letters; take the spoken copy away with them.
      return () => spoken.forEach((w) => w.remove());
    });
    // On the first page of a visit the opening loader covers the hero. Set the entrance up as it starts
    // to lift (still covering everything) and play it as the hero comes into view, at the end of the lift.
    const waiting =
      document.documentElement.classList.contains("is-opening") && !document.querySelector(".opener.is-leaving");
    const onLift = () => intro(LIFT_LEAD_S, true);
    if (waiting) window.addEventListener(LIFTING_EVENT, onLift, { once: true });
    else intro();

    let later: ReturnType<typeof gsap.matchMedia> | undefined;
    const cancel = whenIdle(() => {
      later = gsap.matchMedia();
      later.add(MOTION_OK, () => {
        const q = <T extends Element>(s: string) => gsap.utils.toArray<T>(s);
        for (const el of q<HTMLElement>("[data-split]")) {
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit: (s) =>
              gsap.from(s.lines, {
                yPercent: 110,
                duration: 1,
                ease: "expo.out",
                stagger: 0.09,
                scrollTrigger: { trigger: el, start: "top 88%", once: true },
              }),
          });
        }

        for (const group of q<HTMLElement>("[data-stagger]")) {
          gsap.from(group.children, {
            y: 60,
            scale: 0.92,
            opacity: 0,
            duration: 0.9,
            ease: "back.out(1.6)",
            stagger: 0.1,
            scrollTrigger: { trigger: group, start: "top 85%", once: true },
          });
        }
      });
    });

    // Display fonts change line breaks; re-measure once they are in.
    void document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      window.removeEventListener(LIFTING_EVENT, onLift);
      cancel();
      later?.revert();
      mm.revert();
    };
  });

  return null;
}
