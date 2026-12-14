/**
 * CompareSlider behaviour — ported from BRANDEAME-referencia.html
 * (#comparar, .compare): a native <input type="range"> overlays the two
 * layers and its `input` event sets the container's --x custom property
 * (percent), which the stylesheet (T1) uses to clip the "before" layer.
 *
 * The native range is the control: fully keyboard operable (arrows,
 * Home/End, Page Up/Down), 44px+ touch target via the component's scoped
 * style, and visible focus. The script only mirrors the value into --x
 * and a human-readable aria-valuetext ("48% visible").
 *
 * Enhancement contract (see CompareSlider.astro):
 * - root: [data-compare]
 * - control: [data-compare-input] (type="range", min 0, max 100)
 */

/**
 * @param {ParentNode} [scope=document]
 * @returns {number} number of sliders enhanced
 */
export function initCompareSlider(scope: ParentNode = document): number {
  const roots = (
    scope instanceof Element && scope.matches?.("[data-compare]")
      ? [scope]
      : [...scope.querySelectorAll("[data-compare]")]
  ) as HTMLElement[];

  for (const root of roots) {
    if (root.dataset.enhanced === "compare-slider") continue;
    const input = root.querySelector<HTMLInputElement>("[data-compare-input]");
    if (!input) continue;
    root.dataset.enhanced = "compare-slider";

    const apply = () => {
      const value = Number(input.value) || 0;
      root.style.setProperty("--x", value + "%");
      input.setAttribute("aria-valuetext", value + "% visible");
    };

    input.addEventListener("input", apply);
    apply();
  }
  return roots.length;
}
