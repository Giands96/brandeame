/**
 * Page transition — blue sheet that stretches up from the bottom on
 * internal navigation, covers the screen, then (on the new page) keeps
 * travelling upward and off-screen to reveal it. The cross-page state
 * is a sessionStorage timestamp; a tiny inline script in Layout's <head>
 * reads it before first paint and puts the sheet in its covering state
 * (html.pt-covering), so the new page never flashes uncovered. Fully
 * opt-out under prefers-reduced-motion or the manual motion-off toggle:
 * links then navigate natively. Same-page hash links, modified clicks,
 * downloads, target=_blank and external URLs are never intercepted.
 */

const STORAGE_KEY = "brandeame-page-transition";
const FLAG_MAX_AGE_MS = 5000;
const FALLBACK_MS = 1000;

function motionAllowed(): boolean {
  return (
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !document.documentElement.classList.contains("motion-off")
  );
}

export function initPageTransition(scope: ParentNode = document): number {
  const overlay = scope.querySelector<HTMLElement>(".page-transition");
  if (!overlay || overlay.dataset.enhanced === "page-transition") return 0;
  overlay.dataset.enhanced = "page-transition";

  // Arrival: the head script already put us in the covering state. Hold
  // the sheet until the initial fonts are ready so the reveal does not
  // fight the font/layout swap on the new page (that race reads as an
  // abrupt cut). A timeout bounds the wait if fonts.ready never settles.
  if (document.documentElement.classList.contains("pt-covering")) {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage unavailable: flag already consumed by the class check */
    }
    let exitStarted = false;
    const beginExit = (): void => {
      if (exitStarted) return;
      exitStarted = true;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document.documentElement.classList.remove("pt-covering");
          overlay.classList.add("is-exiting");
          window.setTimeout(() => overlay.classList.remove("is-exiting"), 980);
        });
      });
    };
    window.setTimeout(beginExit, 1600);
    if (document.fonts?.ready) {
      void document.fonts.ready.then(beginExit, beginExit);
    } else {
      beginExit();
    }
  }

  // Back/forward cache restore: never leave a stale sheet behind.
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    overlay.classList.remove("is-covering", "is-exiting");
    document.documentElement.classList.remove("pt-covering");
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  });

  let transitioning = false;
  document.addEventListener("click", (event) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    if (!motionAllowed() || transitioning) return;

    const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
    if (!anchor || anchor.hasAttribute("download")) return;
    if (anchor.target && anchor.target !== "_self") return;

    const url = new URL(anchor.href, window.location.href);
    if (url.origin !== window.location.origin) return;
    if (url.pathname === window.location.pathname) return; // same-page/hash: native

    event.preventDefault();
    transitioning = true;
    overlay.classList.add("is-covering");
    try {
      window.sessionStorage.setItem(STORAGE_KEY, String(Date.now()));
    } catch {
      /* arrival will simply skip the exit animation without storage */
    }
    // Navigate at the end of the cover animation; the timeout is only a
    // fallback (hidden tab, interrupted transition).
    let navigated = false;
    const navigate = (): void => {
      if (navigated) return;
      navigated = true;
      overlay.removeEventListener("transitionend", onTransitionEnd);
      window.location.href = url.href;
    };
    const onTransitionEnd = (endEvent: TransitionEvent): void => {
      if (endEvent.propertyName === "transform") navigate();
    };
    overlay.addEventListener("transitionend", onTransitionEnd);
    window.setTimeout(navigate, FALLBACK_MS);
  });

  return 1;
}
