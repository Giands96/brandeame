import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";

/**
 * Brandeame motion layer (S5).
 *
 * Source of truth: BRANDEAME-referencia.html. Evidence extracted from it:
 * - Hero is `<section class="hero stage loop">` with `.headline .line` rows,
 *   a scribble underline inside `.line.sell`, `.cat-anchor > .cat-repel >
 *   .cat-float`, `.rays`, `.yarn`, and `.shiny.first` / `.shiny.second`.
 * - Entrances run once when ~13% visible: opacity .8 -> 1, translateY(28px)
 *   -> 0, 560ms, cubic-bezier(.22, 1, .36, 1), staggered 75ms per item
 *   (capped at 180ms). Selector list preserved in REFERENCE_ENTRANCE_SELECTOR.
 * - `.loop` scenes get `.on-screen` at 12% visibility; CSS loops pause when
 *   a scene is off-screen or the tab is hidden.
 * - Loops: cat bob 3.4s ease-in-out alternate, sparkle twinkle 1.6s
 *   alternate (second sparkle delayed -1.3s), ticker glide 34s linear and
 *   ticker icons spin 14s linear, pointer/wordplay tap 4.2s.
 * - The stage cat repels from the pointer (fine pointer + mouse only,
 *   smoothed follow, max 36px displacement, rotation clamped to +/-4deg)
 *   and relaxes back to center on pointer leave.
 * - The ticker glide is CSS-only (reference `glide` keyframes on each
 *   duplicated copy); it must never depend on this module being alive.
 *
 * Supported hooks (all optional; missing hooks are ignored, never thrown):
 * - `[data-animate]`            scroll reveal. Values: "rise" (default),
 *                               "fade" (opacity only), "scale" (scale .96).
 * - REFERENCE_ENTRANCE_SELECTOR scroll reveals for reference classes that
 *                               do not carry `[data-animate]`.
 * - `.headline .sell svg path`, `[data-scribble] path`
 *                               scribble stroke draw-on-scroll (real <path>
 *                               elements only; <use> shadow paths are skipped).
 * - `.cat-float`, `.shiny`, `.ticker div`, `.ticker svg`,
 *   `.pointer`, `.wordplay svg`, `.browser svg`
 *                               looping motion, played only while their
 *                               closest `.loop` scene is on screen.
 * - `.stage` + `.cat-anchor` + `.cat-repel`
 *                               pointer-repel cat layer (see above).
 * - `[data-parallax="0.15"]`    opt-in subtle parallax: the value is a
 *                               fraction; motion is +/- value * 60px,
 *                               scrubbed over the element's pass. The
 *                               reference has no generic scroll parallax
 *                               (its `.art` uses sticky positioning), so
 *                               parallax exists only where marked.
 *
 * The time-meter sliders and the before/after compare slider are owned by
 * the interactive layer (T4). This module never writes their values; it
 * only reveals their containers through the entrance hooks above.
 *
 * Reduced motion: when `prefers-reduced-motion: reduce` matches, no
 * tweens, loops, parallax, or pointer repulsion are created and elements
 * keep their natural final state. A change to "reduce" at runtime tears
 * everything down via destroyAnimations().
 *
 * Parent integration (Layout.astro or the page):
 *   import { initAnimations } from "../scripts/animations";
 *   import "../styles/animations/animations.css";
 *   initAnimations();
 * Astro view transitions: call destroyAnimations() before a swap and
 * initAnimations() after it.
 */

const EASE_OUT = "brandeame-out";
let entranceEase: string = EASE_OUT;
const MAX_STAGGER_MS = 180;

const REFERENCE_ENTRANCE_SELECTOR = [
  ".headline .line",
  ".pitch",
  ".duo-title > span",
  ".duo-info",
  ".players",
  ".console-menu button",
  ".machine",
  ".contact h1",
  ".contact dl > div",
  ".pad h2",
  "#ring",
  ".worklog li",
  ".index a",
  ".cover",
  ".mosaic a",
  ".farewell",
  ".offers article p",
  ".steps details",
].join(",");

interface LoopTween {
  tween: gsap.core.Tween | gsap.core.Timeline;
  scene: Element | null;
}

let activeCtx: gsap.Context | null = null;
let loopObserver: IntersectionObserver | null = null;
let loopTweens: LoopTween[] = [];
let cleanups: Array<() => void> = [];
let initialized = false;

function qsa(root: ParentNode, selector: string): Element[] {
  return Array.from(root.querySelectorAll(selector));
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function finePointer(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );
}

function registerLoop(
  tween: gsap.core.Tween | gsap.core.Timeline,
  trigger: Element,
): void {
  loopTweens.push({ tween, scene: trigger.closest(".loop") });
}

/* Ticker glide is CSS-driven (.ticker div glide keyframes, as in the
   reference); intentionally no GSAP tween for it. */

function setFinalStates(root: ParentNode): void {
  // Reduced motion: content must render at its final state. Nothing was
  // hidden by CSS, so this only drops any stale inline motion styles and
  // marks loop scenes as on-screen for parity with the reference.
  qsa(root, ".loop").forEach((scene) => scene.classList.add("on-screen"));
  qsa(root, "[data-animate]").forEach((el) => {
    const style = (el as HTMLElement).style;
    style.removeProperty("transform");
    style.removeProperty("opacity");
  });
}

function destroyAnimations(): void {
  loopObserver?.disconnect();
  loopObserver = null;

  const pendingCleanups = cleanups.splice(0, cleanups.length);
  pendingCleanups.forEach((cleanup) => {
    try {
      cleanup();
    } catch {
      // Cleanup must never throw while tearing down.
    }
  });

  activeCtx?.revert();
  activeCtx = null;
  loopTweens = [];
  initialized = false;

  if (typeof document !== "undefined") {
    delete document.documentElement.dataset.gsapMotion;
  }
}

function initAnimations(scope?: ParentNode): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const rootNode: ParentNode = scope ?? document;
  if (initialized) destroyAnimations();

  if (prefersReducedMotion()) {
    setFinalStates(rootNode);
    return;
  }

  try {
    gsap.registerPlugin(ScrollTrigger);
    if (!CustomEase.get(EASE_OUT)) {
      // Exact curve from the reference entrance animation.
      CustomEase.create(EASE_OUT, "M0,0,C0.22,1,0.36,1,1,1");
    }
  } catch {
    // CustomEase unavailable: fall back to a built-in ease instead of
    // aborting the whole motion layer.
    entranceEase = "power3.out";
  }

  const hasObserver = "IntersectionObserver" in window;
  initialized = true;
  document.documentElement.dataset.gsapMotion = "active";

  try {
    activeCtx = gsap.context(() => {
    // ---- Scroll reveals -------------------------------------------------
    const entranceSet = new Set<Element>([
      ...qsa(rootNode, "[data-animate]"),
      ...qsa(rootNode, REFERENCE_ENTRANCE_SELECTOR),
    ]);
    const entrances = Array.from(entranceSet).filter(
      (el): el is HTMLElement => el instanceof HTMLElement,
    );

    entrances.forEach((el) => {
      const variant = el.dataset.animate ?? "rise";
      if (variant === "fade") {
        gsap.set(el, { opacity: 0 });
      } else if (variant === "scale") {
        gsap.set(el, { opacity: 0.8, y: 28, scale: 0.96 });
      } else {
        gsap.set(el, { opacity: 0.8, y: 28 });
      }
    });

    if (entrances.length > 0) {
      ScrollTrigger.batch(entrances, {
        start: "top 88%",
        once: true,
        onEnter: (batch) => {
          batch.forEach((target, index) => {
            const el = target as HTMLElement;
            const variant = el.dataset.animate ?? "rise";
            const delay = Math.min(index * 75, MAX_STAGGER_MS) / 1000;
            if (variant === "fade") {
              gsap.to(el, {
                opacity: 1,
                duration: 0.56,
                delay,
                ease: entranceEase,
                clearProps: "opacity",
              });
            } else if (variant === "scale") {
              gsap.to(el, {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.56,
                delay,
                ease: entranceEase,
                clearProps: "transform,opacity",
              });
            } else {
              gsap.to(el, {
                opacity: 1,
                y: 0,
                duration: 0.56,
                delay,
                ease: entranceEase,
                clearProps: "transform,opacity",
              });
            }
          });
        },
      });
    }

    // ---- Scribble draw ----------------------------------------------------
    qsa(rootNode, ".headline .sell svg path, [data-scribble] path").forEach(
      (path) => {
        if (!(path instanceof SVGPathElement)) return;
        let length = 0;
        try {
          length = path.getTotalLength();
        } catch {
          return;
        }
        if (!Number.isFinite(length) || length <= 0) return;
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 0.9,
          ease: "power2.inOut",
          clearProps: "strokeDasharray,strokeDashoffset",
          scrollTrigger: {
            trigger: path.closest("section") ?? path,
            start: "top 85%",
            once: true,
          },
        });
      },
    );

    // ---- Opt-in parallax --------------------------------------------------
    qsa(rootNode, "[data-parallax]").forEach((el) => {
      const raw = Number((el as HTMLElement).dataset.parallax);
      if (!Number.isFinite(raw) || raw === 0) return;
      const travel = Math.min(Math.abs(raw), 0.5) * 60 * Math.sign(raw);
      gsap.fromTo(
        el,
        { y: travel },
        {
          y: -travel,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        },
      );
    });

    // ---- Looping scenes ---------------------------------------------------
    const pausedInScene = (el: Element): boolean =>
      hasObserver && el.closest(".loop") !== null;

    qsa(rootNode, ".cat-float").forEach((el) => {
      const tween = gsap.fromTo(
        el,
        { yPercent: 1.8, rotation: -2 },
        {
          yPercent: -2.2,
          rotation: 3,
          duration: 3.4,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          paused: pausedInScene(el),
        },
      );
      registerLoop(tween, el);
    });

    qsa(rootNode, ".shiny").forEach((el) => {
      const tween = gsap.fromTo(
        el,
        { scale: 1, rotation: 0 },
        {
          scale: 0.74,
          rotation: 24,
          transformOrigin: "50% 50%",
          duration: 1.6,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          delay: el.classList.contains("second") ? -1.3 : 0,
          paused: pausedInScene(el),
        },
      );
      registerLoop(tween, el);
    });

    qsa(rootNode, ".ticker svg").forEach((el) => {
      const tween = gsap.fromTo(
        el,
        { rotation: 0 },
        {
          rotation: 360,
          transformOrigin: "50% 50%",
          duration: 14,
          ease: "none",
          repeat: -1,
          paused: pausedInScene(el),
        },
      );
      registerLoop(tween, el);
    });

    // Reference tap loop: 4.2s total, tap at 76% of the cycle.
    qsa(rootNode, ".pointer, .wordplay svg, .browser svg").forEach((el) => {
      const timeline = gsap.timeline({
        repeat: -1,
        paused: pausedInScene(el),
        defaults: { ease: "sine.inOut" },
      });
      timeline
        .set(el, { rotation: -8, xPercent: 0, yPercent: 0, scale: 1 })
        .to(el, { rotation: -8, duration: 2.52 })
        .to(el, {
          xPercent: -10,
          yPercent: -16,
          rotation: -14,
          scale: 0.95,
          duration: 0.672,
        })
        .to(el, {
          xPercent: 0,
          yPercent: 0,
          rotation: -8,
          scale: 1,
          duration: 1.008,
        });
      registerLoop(timeline, el);
    });

    // ---- Stage pointer repulsion (hero cat) -------------------------------
    qsa(rootNode, ".stage").forEach((stage) => {
      const anchor = stage.querySelector(".cat-anchor");
      const layer = stage.querySelector(".cat-repel");
      if (!anchor || !layer) return;

      const toX = gsap.quickTo(layer, "x", { duration: 0.35, ease: "power3.out" });
      const toY = gsap.quickTo(layer, "y", { duration: 0.35, ease: "power3.out" });
      const toRotation = gsap.quickTo(layer, "rotation", {
        duration: 0.35,
        ease: "power3.out",
      });

      const onMove = (event: PointerEvent): void => {
        if (prefersReducedMotion() || !finePointer()) return;
        if (event.pointerType !== "mouse") return;
        // Read from the stationary anchor so the layer does not chase
        // its own transform (same detail as the reference).
        const box = anchor.getBoundingClientRect();
        const dx = box.left + box.width * 0.5 - event.clientX;
        const dy = box.top + box.height * 0.48 - event.clientY;
        const distance = Math.hypot(dx, dy);
        const radius = Math.min(250, box.width * 0.68);
        const closeness = Math.max(0, 1 - distance / radius);
        const displacement = Math.min(36, box.width * 0.12) * closeness ** 1.25;
        const denominator = Math.max(distance, 1);
        const x = (dx / denominator) * displacement;
        const y = (dy / denominator) * displacement;
        toX(x);
        toY(y);
        toRotation(Math.max(-4, Math.min(4, x * 0.13)));
      };

      const onLeave = (): void => {
        toX(0);
        toY(0);
        toRotation(0);
      };

      (stage as HTMLElement).addEventListener("pointermove", onMove, { passive: true });
      (stage as HTMLElement).addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        (stage as HTMLElement).removeEventListener("pointermove", onMove);
        (stage as HTMLElement).removeEventListener("pointerleave", onLeave);
      });
    });

    // ---- Loop visibility, tab visibility, reduced-motion changes ----------
    const loopScenes = qsa(rootNode, ".loop");
    if (hasObserver && loopScenes.length > 0) {
      loopObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            entry.target.classList.toggle("on-screen", entry.isIntersecting);
            loopTweens
              .filter((loop) => loop.scene === entry.target)
              .forEach((loop) => {
                if (entry.isIntersecting) loop.tween.play();
                else loop.tween.pause();
              });
          });
        },
        { threshold: 0.12 },
      );
      loopScenes.forEach((scene) => loopObserver?.observe(scene));
    } else {
      loopScenes.forEach((scene) => scene.classList.add("on-screen"));
      loopTweens.forEach((loop) => loop.tween.play());
    }

    const onVisibilityChange = (): void => {
      if (document.hidden) {
        loopTweens.forEach((loop) => loop.tween.pause());
      } else {
        loopTweens.forEach((loop) => {
          if (!loop.scene || loop.scene.classList.contains("on-screen")) {
            loop.tween.play();
          }
        });
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    cleanups.push(() =>
      document.removeEventListener("visibilitychange", onVisibilityChange),
    );

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onReducedChange = (): void => {
      if (reducedQuery.matches) destroyAnimations();
    };
    reducedQuery.addEventListener("change", onReducedChange);
    cleanups.push(() =>
      reducedQuery.removeEventListener("change", onReducedChange),
    );

    const refreshOnLoad = (): void => ScrollTrigger.refresh();
    window.addEventListener("load", refreshOnLoad, { once: true });
    cleanups.push(() => window.removeEventListener("load", refreshOnLoad));
    });
  } catch {
    // A failed motion setup must never freeze the page: drop the GSAP
    // ownership flags so the reference CSS loops run standalone, and
    // clear any entrance inline styles already applied.
    delete document.documentElement.dataset.gsapMotion;
    qsa(rootNode, ".loop").forEach((scene) => scene.classList.add("on-screen"));
    [
      ...qsa(rootNode, "[data-animate]"),
      ...qsa(rootNode, REFERENCE_ENTRANCE_SELECTOR),
    ].forEach((el) => {
      const style = (el as HTMLElement).style;
      style?.removeProperty("transform");
      style?.removeProperty("opacity");
    });
    initialized = false;
  }
}

export { destroyAnimations, initAnimations };
export default initAnimations;
