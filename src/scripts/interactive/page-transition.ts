const STORAGE_KEY = "brandeame-page-transition";
const COVER_FALLBACK_MS = 850;
const REVEAL_FALLBACK_MS = 900;

function motionAllowed(): boolean {
  return (
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !document.documentElement.classList.contains("motion-off")
  );
}

function afterAnimation(
  overlay: HTMLElement,
  name: string,
  fallbackMs: number,
  done: () => void,
): () => void {
  const timer = window.setTimeout(finish, fallbackMs);
  overlay.addEventListener("animationend", handleEnd);
  overlay.addEventListener("animationcancel", handleEnd);

  function cancel(): void {
    window.clearTimeout(timer);
    overlay.removeEventListener("animationend", handleEnd);
    overlay.removeEventListener("animationcancel", handleEnd);
  }

  function finish(): void {
    cancel();
    done();
  }

  function handleEnd(event: AnimationEvent): void {
    // Pseudo-elements also emit animation events on the overlay.
    if (event.target === overlay && !event.pseudoElement && event.animationName === name) {
      finish();
    }
  }

  return cancel;
}

export function initPageTransition(scope: ParentNode = document): number {
  const overlay = scope.querySelector<HTMLElement>(".page-transition");
  if (!overlay || overlay.dataset.enhanced === "page-transition") return 0;
  overlay.dataset.enhanced = "page-transition";

  const root = document.documentElement;
  let transitioning = false;
  let cancelCover: (() => void) | undefined;
  let cancelReveal: (() => void) | undefined;
  let arrivalFrame = 0;

  if (root.classList.contains("pt-covering")) {
    if (!motionAllowed()) {
      root.classList.remove("pt-covering");
    } else {
      transitioning = true;
      // Give the browser one paint with the arrival sheet fully covering.
      arrivalFrame = window.requestAnimationFrame(() => {
        arrivalFrame = window.requestAnimationFrame(() => {
          overlay.classList.add("is-exiting");
          root.classList.remove("pt-covering");
          cancelReveal = afterAnimation(overlay, "pt-reveal", REVEAL_FALLBACK_MS, () => {
            overlay.classList.remove("is-exiting");
            transitioning = false;
          });
        });
      });
    }
  }

  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    window.cancelAnimationFrame(arrivalFrame);
    cancelCover?.();
    cancelReveal?.();
    overlay.classList.remove("is-covering", "is-exiting");
    root.classList.remove("pt-covering");
    transitioning = false;
  });

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
        event.metaKey || event.shiftKey || event.altKey || !motionAllowed()) return;

    const anchor = event.target instanceof Element
      ? event.target.closest<HTMLAnchorElement>("a[href]")
      : null;
    if (!anchor || anchor.hasAttribute("download")) return;
    if (anchor.target && anchor.target.toLowerCase() !== "_self") return;

    const url = new URL(anchor.href);
    const current = window.location;
    if (!["http:", "https:"].includes(url.protocol) || url.origin !== current.origin) return;
    if (url.pathname === current.pathname && url.search === current.search) return;

    event.preventDefault();
    if (transitioning) return;

    transitioning = true;
    overlay.classList.add("is-covering");
    cancelCover = afterAnimation(overlay, "pt-cover", COVER_FALLBACK_MS, () => {
      if (motionAllowed()) {
        try {
          window.sessionStorage.setItem(STORAGE_KEY, String(Date.now()));
        } catch {
          // Navigation works when storage is unavailable.
        }
      }
      window.location.assign(url.href);
    });
  });

  return 1;
}
