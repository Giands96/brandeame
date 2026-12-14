/**
 * DemoShowcase behaviour — ported from BRANDEAME-referencia.html
 * (#prueba demo switcher: [data-case] buttons + #demo-body, and the
 * [data-demo] gallery links in .gallery that jump to a case).
 *
 * Three-step canned simulation per business (Tienda / Inmobiliaria /
 * Restaurante): pick an option → see the panel result → advance or
 * restart. Copy lives in the root's data-demo-cases JSON attribute
 * rendered by DemoShowcase.astro; descriptions use {value} /
 * {valueLower} tokens.
 * No case data is invented by this script.
 *
 * Enhancement contract (see DemoShowcase.astro):
 * - root: [data-demo-showcase] (+ data-demo-cases JSON attribute)
 * - case buttons: [data-case] (aria-pressed)
 * - heading: [data-demo-heading], image: [data-demo-image] (optional)
 * - body: [data-demo-body] (aria-live="polite")
 * - page-wide: any [data-demo="0..2"] anchor/button selects that case
 *   (delegated, installed once). Anchor href="#prueba" still navigates.
 */

let demoLinksInstalled = false;

export function parseDemoCases(root) {
  // Preferred: JSON carried (HTML-escaped) on the root's data attribute
  // by DemoShowcase.astro. Fallback: a [data-demo-data] JSON block.
  const raw = root.dataset.demoCases || root.querySelector("[data-demo-data]")?.textContent;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function motionAllowed() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * @param {ParentNode} [scope=document]
 * @returns {number} number of showcases enhanced
 */
export function initDemoShowcase(scope = document) {
  const roots =
    scope instanceof Element && scope.matches?.("[data-demo-showcase]")
      ? [scope]
      : [...scope.querySelectorAll("[data-demo-showcase]")];

  const controllers = new Map();

  for (const root of roots) {
    if (root.dataset.enhanced === "demo-showcase") continue;
    const cases = parseDemoCases(root);
    const box = root.querySelector("[data-demo-body]");
    const heading = root.querySelector("[data-demo-heading]");
    const image = root.querySelector("[data-demo-image]");
    if (!cases.length || !box) continue;
    root.dataset.enhanced = "demo-showcase";

    let demo = 0;
    let choice = 0;
    let step = 0;

    function describe(template, value) {
      return String(template || "")
        .replaceAll("{valueLower}", String(value).toLowerCase())
        .replaceAll("{value}", String(value));
    }

    function render(focus = false) {
      const data = cases[demo];
      box.replaceChildren();
      if (!step) {
        box.append(el("p", "", data.hint));
        const group = el("div", "options");
        group.setAttribute("role", "group");
        group.setAttribute("aria-label", data.label || "");
        data.values.forEach((value, i) => {
          const button = el("button", "", value);
          button.type = "button";
          button.dataset.option = String(i);
          button.setAttribute("aria-pressed", String(choice === i));
          group.append(button);
        });
        box.append(group);
        const next = el("button", "btn", data.action);
        next.type = "button";
        next.dataset.next = "";
        box.append(next);
      } else {
        const result = el("div", "demo-result");
        result.append(el("b", "", step === 1 ? data.result : data.done));
        result.append(el("p", "", describe(data.description, data.values[choice])));
        result.append(
          el("p", "", step === 2 ? data.final : "Simulación del panel de tu equipo."),
        );
        box.append(result);
        const reset = el("button", "under", "Reiniciar");
        reset.type = "button";
        reset.dataset.reset = "";
        box.append(reset);
        if (step === 1) {
          const nextStep = el("button", "under", data.next);
          nextStep.type = "button";
          nextStep.dataset.next = "";
          box.append(nextStep);
        } else {
          const cta = el("a", "under", "Armar mi consulta");
          cta.href = "/servicios#alcance";
          box.append(cta);
        }
      }
      if (focus) {
        const target =
          (step === 1 ? box.querySelector("[data-next]") : null) ||
          box.querySelector("button");
        target?.focus({ preventScroll: true });
        if (motionAllowed() && typeof box.animate === "function") {
          box.animate(
            [
              { opacity: 0.5, transform: "translateY(10px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 300, easing: "ease-out" },
          );
        }
      }
    }

    function scene(n, focus = false) {
      const index = Math.min(Math.max(Number(n) || 0, 0), cases.length - 1);
      const swapped = demo !== index;
      demo = index;
      choice = 0;
      step = 0;
      const data = cases[demo];
      if (heading && data.title) heading.innerHTML = data.title;
      if (image) {
        if (data.imageSrc) image.src = data.imageSrc;
        if (data.alt != null) image.alt = data.alt;
      }
      root
        .querySelectorAll("[data-case]")
        .forEach((button) =>
          button.setAttribute(
            "aria-pressed",
            String(Number(button.dataset.case) === demo),
          ),
        );
      if (swapped && motionAllowed() && image && typeof image.animate === "function") {
        image.animate(
          [
            { opacity: 0.4, transform: "scale(1.05)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 420, easing: "ease-out" },
        );
      }
      render(focus);
      // Text-change animation: fade/slide the new heading + body in so a
      // case switch reads as a transition, not an instant swap.
      if (swapped && motionAllowed()) {
        const swapFrames = [
          { opacity: 0, transform: "translateY(10px)" },
          { opacity: 1, transform: "none" },
        ];
        const swapOptions = { duration: 340, easing: "cubic-bezier(.22,1,.36,1)" };
        heading?.animate?.(swapFrames, swapOptions);
        box.animate?.(swapFrames, swapOptions);
      }
    }

    box.addEventListener("click", (event) => {
      const button = event.target.closest?.("button");
      if (!button) return;
      if (button.hasAttribute("data-option")) {
        choice = Number(button.dataset.option) || 0;
        box
          .querySelectorAll("[data-option]")
          .forEach((elNode) =>
            elNode.setAttribute("aria-pressed", String(elNode === button)),
          );
      } else {
        step = button.hasAttribute("data-reset") ? 0 : step + 1;
        render(true);
      }
    });

    root.querySelectorAll("[data-case]").forEach((button) => {
      button.addEventListener("click", () => scene(Number(button.dataset.case) || 0));
    });

    controllers.set(root, { scene });
    render(false);
    // Cross-page entry from the Demos gallery: /?demo=N#prueba preselects.
    const demoParam = new URLSearchParams(window.location.search).get("demo");
    if (demoParam !== null) scene(Number(demoParam));
  }

  // Gallery / catalog [data-demo] triggers anywhere on the page (reference:
  // .gallery mosaic anchors and the "Probar el flujo de un pedido" link).
  if (!demoLinksInstalled && scope === document) {
    demoLinksInstalled = true;
    document.addEventListener("click", (event) => {
      const trigger = event.target.closest?.("[data-demo]");
      if (!trigger) return;
      const n = Number(trigger.dataset.demo);
      if (!Number.isFinite(n)) return;
      for (const { scene } of controllers.values()) scene(n);
      // If a showcase exists but was enhanced from another scope, fall back
      // to the first showcase on the page.
      if (!controllers.size) {
        document
          .querySelector("[data-demo-showcase]")
          ?.querySelectorAll("[data-case]")
          .forEach((button) => {
            if (Number(button.dataset.case) === n) button.click();
          });
      }
    });
  }

  return roots.length;
}
