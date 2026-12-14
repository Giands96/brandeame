/**
 * Interactive behaviour barrel — T4 (S6) for the Brandeame Astro build.
 *
 * Parent integration (seam, T7): components under
 * src/components/interactive/ already include their own <script> tags
 * that call the matching initializer below, so rendering a component is
 * enough for contact form / compare slider / demo showcase
 * / service showroom. The two page-level behaviours need one import in
 * the Layout (or index page) <script>:
 *
 *   import { initNavigation, initSmoothAnchors } from
 *     "../../scripts/interactive/index.ts";
 *   initNavigation();       // no-op until T1 adds data-menu-toggle /
 *                           // aria-controls markup to the header
 *   initSmoothAnchors();    // same-page anchor smooth scroll + focus
 *
 * Or enhance everything at once with initAllInteractive(). Every
 * initializer is idempotent, scoped by data attributes, and a safe
 * no-op when its markup is absent (progressive enhancement: all copy
 * renders without JavaScript).
 */

export { initContactForm } from "./contact-form.ts";
/* Time meter moved to the React island: components/interactive/TimeMeterReact.tsx */
export { initCompareSlider } from "./compare-slider.ts";
export { initDemoShowcase, parseDemoCases } from "./demo-showcase.ts";
export { initServiceShowroom, parseServiceChannels } from "./service-showroom.ts";
export { initSmoothAnchors } from "./smooth-anchors.ts";
export { initNavigation } from "./navigation.ts";
export { initClock } from "./clock.ts";
export { initAccordions } from "./accordions.ts";
export { initCatalogArt } from "./catalog-art.ts";
export { initPageTransition } from "./page-transition.ts";

import { initContactForm } from "./contact-form.ts";
/* (time meter: React island, no vanilla initializer) */
import { initCompareSlider } from "./compare-slider.ts";
import { initDemoShowcase } from "./demo-showcase.ts";
import { initServiceShowroom } from "./service-showroom.ts";
import { initSmoothAnchors } from "./smooth-anchors.ts";
import { initNavigation } from "./navigation.ts";
import { initClock } from "./clock.ts";
import { initAccordions } from "./accordions.ts";
import { initCatalogArt } from "./catalog-art.ts";
import { initPageTransition } from "./page-transition.ts";

/** Enhance every interactive component present in the document. */
export function initAllInteractive(scope: ParentNode = document): void {
  initContactForm(scope);
  initCompareSlider(scope);
  initDemoShowcase(scope);
  initClock(scope);
  initAccordions(scope);
  initCatalogArt(scope);
  initPageTransition(scope);
  initServiceShowroom(scope);
  if (scope === document) {
    initNavigation(scope);
    initSmoothAnchors();
  }
}
