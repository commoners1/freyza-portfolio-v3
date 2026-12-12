/**
 * How far the loader and curtain reach past the viewport. iOS 26 Safari stops
 * fixed layers at the top of its floating, see-through toolbar but shows page
 * content under it, so these covers sit in the page, over the viewport, and
 * reach on under the toolbar. globals.css mirrors it (12rem).
 */
export const BLEED_PX = 192;

/**
 * Lay a cover's frame over the viewport in page coordinates, reaching
 * BLEED_PX past the bottom but never past the end of the page. Sets
 * --frame-top, --frame-h and --frame-pad (the part below the viewport).
 */
export function placeOverViewport(frame: HTMLElement | null) {
  if (!frame) return;
  const top = window.scrollY;
  const view = window.innerHeight;
  const height = Math.max(view, Math.min(view + BLEED_PX, document.documentElement.scrollHeight - top));
  frame.style.setProperty("--frame-top", `${top}px`);
  frame.style.setProperty("--frame-h", `${height}px`);
  frame.style.setProperty("--frame-pad", `${height - view}px`);
}

/** Keep a frame over the viewport while the page scrolls or resizes; returns the cleanup. */
export function followViewport(frame: HTMLElement | null): () => void {
  const onMove = () => placeOverViewport(frame);
  onMove();
  window.addEventListener("scroll", onMove, { passive: true });
  window.addEventListener("resize", onMove);
  return () => {
    window.removeEventListener("scroll", onMove);
    window.removeEventListener("resize", onMove);
  };
}
