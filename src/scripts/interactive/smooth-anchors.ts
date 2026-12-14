/**
 * Smooth anchor navigation — distilled from BRANDEAME-referencia.html.
 *
 * Evidence: the reference intercepts same-page `a[href^="#"]` clicks,
 * smooth-scrolls when motion is allowed (and jumps instantly otherwise,
 * including prefers-reduced-motion), moves focus to the target section,
 * and records the hash with history.pushState. Its SPA page-router part
 * is intentionally NOT ported here: the Astro build is a single page,
 * so sections are real elements in the document.
 *
 * Behaviour preserved for the single-page build:
 * - only same-page anchors whose target element exists are intercepted;
 *   modified clicks (ctrl/meta/shift/alt), target="_blank", downloads and
 *   cross-page links keep native behaviour;
 * - "#contenido" scrolls to the top and focuses <main id="contenido">
 *   (or the element with that id);
 * - the target receives tabindex="-1" when it is not naturally focusable,
 *   then focus({ preventScroll: true }) so keyboard/SR users land on the
 *   section heading region instead of only scrolling visually;
 * - prefers-reduced-motion → instant jump, never smooth.
 *
 * No markup required; the parent loads this once (see index.js).
 */

let installed = false;

function isNaturallyFocusable(element: Element): boolean {
  return /^(?:a|button|input|select|textarea|summary)$/i.test(element.tagName) ||
    element.hasAttribute("tabindex");
}

export function initSmoothAnchors(): number {
  if (installed || typeof document === "undefined") return 0;
  installed = true;

  document.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!anchor || anchor.hasAttribute("download")) return;
    if (anchor.target && anchor.target !== "_self") return;
    const { hash, pathname } = anchor;
    if (!hash || hash === "#") return;
    if (pathname && pathname !== window.location.pathname) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduced ? "instant" : "smooth";

    if (hash === "#contenido") {
      event.preventDefault();
      const content = (document.getElementById("contenido") ||
        document.querySelector("main")) as HTMLElement | null;
      window.scrollTo({ top: 0, behavior });
      if (content) {
        if (!isNaturallyFocusable(content)) content.setAttribute("tabindex", "-1");
        content.focus({ preventScroll: true });
      }
      try {
        history.pushState(null, "", hash);
      } catch {
        /* hash already reflects the top-of-page intent */
      }
      return;
    }

    let target: HTMLElement | null = null;
    try {
      target = document.getElementById(decodeURIComponent(hash.slice(1)));
    } catch {
      target = document.getElementById(hash.slice(1));
    }
    if (!target) return; // let the browser handle unknown fragments natively

    event.preventDefault();
    target.scrollIntoView({ behavior, block: "start" });
    if (!isNaturallyFocusable(target)) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    try {
      history.pushState(null, "", hash);
    } catch {
      window.location.hash = hash;
    }
  });

  return 1;
}
