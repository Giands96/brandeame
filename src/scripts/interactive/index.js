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
 *     "../../scripts/interactive/index.js";
 *   initNavigation();       // no-op until T1 adds data-menu-toggle /
 *                           // aria-controls markup to the header
 *   initSmoothAnchors();    // same-page anchor smooth scroll + focus
 *
 * Or enhance everything at once with initAllInteractive(). Every
 * initializer is idempotent, scoped by data attributes, and a safe
 * no-op when its markup is absent (progressive enhancement: all copy
 * renders without JavaScript).
 */

export { initContactForm } from "./contact-form.js";
/* Time meter moved to the React island: components/interactive/TimeMeterReact.tsx */
export { initCompareSlider } from "./compare-slider.js";
export { initDemoShowcase, parseDemoCases } from "./demo-showcase.js";
export { initServiceShowroom, parseServiceChannels } from "./service-showroom.js";
export { initSmoothAnchors } from "./smooth-anchors.js";
export { initNavigation } from "./navigation.js";
export { initClock } from "./clock.js";
export { initAccordions } from "./accordions.js";

import { initContactForm } from "./contact-form.js";
/* (time meter: React island, no vanilla initializer) */
import { initCompareSlider } from "./compare-slider.js";
import { initDemoShowcase } from "./demo-showcase.js";
import { initServiceShowroom } from "./service-showroom.js";
import { initSmoothAnchors } from "./smooth-anchors.js";
import { initNavigation } from "./navigation.js";
import { initClock } from "./clock.js";
import { initAccordions } from "./accordions.js";

/** Enhance every interactive component present in the document. */
export function initAllInteractive(scope = document) {
  initContactForm(scope);
  initCompareSlider(scope);
  initDemoShowcase(scope);
  initClock(scope);
  initAccordions(scope);
  initServiceShowroom(scope);
  if (scope === document) {
    initNavigation(scope);
    initSmoothAnchors();
  }
}
