/** sessionStorage key: the opening loader has played in this tab. */
export const OPENED_KEY = "opened";
/** Fired on window once the opening loader has lifted. */
export const OPENED_EVENT = "opener:done";
/**
 * Fired on window as the opening loader starts to lift, while it still covers
 * the page; the home intro sets up its entrance then.
 */
export const LIFTING_EVENT = "opener:lifting";

/**
 * Runs in <head> before first paint. Marks <html> with `js`, so intro
 * animations only hide content when script is running to show it again,
 * and with `is-opening` on the first page of a visit (motion allowed), so
 * the opening loader covers the page from the very first frame. Where the
 * show would only cost time (a 2G/3G connection, data saver, or a
 * low-memory phone) it marks `is-lite` instead: no loader, and the hero is
 * shown at once rather than waiting for its entrance. On a later page load in
 * the same visit (no loader) it marks `intro-css`: the hero's entrance is
 * then a CSS animation that starts with the first paint, instead of the hero
 * staying hidden until the script has loaded (which held back LCP). Browsers without these
 * signals, like Safari, rely on the loader's own time cap. There is
 * no theme choice: pages alternate black and white sections, so an older
 * stored "theme" is ignored.
 */
export const initScript = `(function(){var d=document.documentElement,n=navigator.connection||{},l=n.saveData||/2g|3g/.test(n.effectiveType)||navigator.deviceMemory<=2;d.classList.add("js");if(l)d.classList.add("is-lite");var o=false;try{o=!sessionStorage.getItem(${JSON.stringify(
  OPENED_KEY,
)})}catch(e){}if(!l&&matchMedia("(prefers-reduced-motion: no-preference)").matches)d.classList.add(o?"is-opening":"intro-css")})()`;
