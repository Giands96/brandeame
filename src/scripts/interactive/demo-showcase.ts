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

interface DemoCase {
  title?: string;
  name?: string;
  hint?: string;
  label?: string;
  values: string[];
  action?: string;
  result?: string;
  done?: string;
  description?: string;
  final?: string;
  next?: string;
  imageSrc?: string;
  alt?: string;
}

export function parseDemoCases(root: HTMLElement): DemoCase[] {
  // Preferred: JSON carried (HTML-escaped) on the root's data attribute
  // by DemoShowcase.astro. Fallback: a [data-demo-data] JSON block.
  const raw = root.dataset.demoCases || root.querySelector("[data-demo-data]")?.textContent;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DemoCase[]) : [];
  } catch {
    return [];
  }
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string | null,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function motionAllowed(): boolean {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * @param {ParentNode} [scope=document]
 * @returns {number} number of showcases enhanced
 */
export function initDemoShowcase(scope: ParentNode = document): number {
  const roots = (
    scope instanceof Element && scope.matches?.("[data-demo-showcase]")
      ? [scope]
      : [...scope.querySelectorAll("[data-demo-showcase]")]
  ) as HTMLElement[];

  const controllers = new Map<HTMLElement, { scene: (n: number, focus?: boolean) => void }>();

  for (const root of roots) {
    if (root.dataset.enhanced === "demo-showcase") continue;
    const cases = parseDemoCases(root);
    const box = root.querySelector<HTMLElement>("[data-demo-body]");
    const heading = root.querySelector<HTMLElement>("[data-demo-heading]");
    const image = root.querySelector<HTMLImageElement>("[data-demo-image]");
    if (!cases.length || !box) continue;
    const body: HTMLElement = box;
    root.dataset.enhanced = "demo-showcase";

    let demo = 0;
    let choice = 0;
    let step = 0;

    function describe(template: string | undefined, value: string | undefined): string {
      return String(template || "")
        .replaceAll("{valueLower}", String(value).toLowerCase())
        .replaceAll("{value}", String(value));
    }

    function render(focus: boolean = false): void {
      const data = cases[demo];
      body.replaceChildren();
      if (!step) {
        body.append(el("p", "", data.hint));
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
        body.append(group);
        const next = el("button", "btn", data.action);
        next.type = "button";
        next.dataset.next = "";
        body.append(next);
      } else {
        const result = el("div", "demo-result");
        result.append(el("b", "", step === 1 ? data.result : data.done));
        result.append(el("p", "", describe(data.description, data.values[choice])));
        result.append(
          el("p", "", step === 2 ? data.final : "Simulación del panel de tu equipo."),
        );
        body.append(result);
        const reset = el("button", "under", "Reiniciar");
        reset.type = "button";
        reset.dataset.reset = "";
        body.append(reset);
        if (step === 1) {
          const nextStep = el("button", "under", data.next);
          nextStep.type = "button";
          nextStep.dataset.next = "";
          body.append(nextStep);
        } else {
          const cta = el("a", "under", "Armar mi consulta");
          cta.href = "/servicios#alcance";
          body.append(cta);
        }
      }
      if (focus) {
        const target =
          (step === 1 ? body.querySelector<HTMLElement>("[data-next]") : null) ||
          body.querySelector<HTMLElement>("button");
        target?.focus({ preventScroll: true });
        if (motionAllowed() && typeof body.animate === "function") {
          body.animate(
            [
              { opacity: 0.5, transform: "translateY(10px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 300, easing: "ease-out" },
          );
        }
      }
    }

    function scene(n: number, focus: boolean = false): void {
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
        .querySelectorAll<HTMLElement>("[data-case]")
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
        body.animate?.(swapFrames, swapOptions);
      }
    }

    body.addEventListener("click", (event) => {
      const button = (event.target as Element | null)?.closest<HTMLButtonElement>("button");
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

    root.querySelectorAll<HTMLElement>("[data-case]").forEach((button) => {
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
      const trigger = (event.target as Element | null)?.closest<HTMLElement>("[data-demo]");
      if (!trigger) return;
      const n = Number(trigger.dataset.demo);
      if (!Number.isFinite(n)) return;
      for (const { scene } of controllers.values()) scene(n);
      // If a showcase exists but was enhanced from another scope, fall back
      // to the first showcase on the page.
      if (!controllers.size) {
        document
          .querySelector("[data-demo-showcase]")
          ?.querySelectorAll<HTMLElement>("[data-case]")
          .forEach((button) => {
            if (Number(button.dataset.case) === n) button.click();
          });
      }
    });
  }

  return roots.length;
}
