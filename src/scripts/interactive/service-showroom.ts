/**
 * ServiceShowroom behaviour — ported from BRANDEAME-referencia.html
 * (.showroom / .console-menu: [data-channel] buttons, .program screens,
 * .space "next service" button, #service-info live region, and the
 * tube scaleY transition in selectService()).
 *
 * Selecting a channel: syncs aria-pressed on the buttons, unhides exactly
 * one program panel, retargets the screen-detail link and the info
 * paragraph/CTA, and moves the "next" hint to the following service.
 * Keyboard: Arrow keys + Home/End move between channel buttons and focus
 * the newly selected one (reference behaviour).
 *
 * Enhancement contract (see ServiceShowroom.astro):
 * - root: [data-service-showroom] (+ data-service-channels JSON)
 * - buttons: [data-channel] (aria-pressed, aria-controls → info region)
 * - panels: [data-service-program] (hidden except the active one)
 * - optional tube wrapper: [data-service-tube] (animated if present)
 * - detail link: [data-service-detail]
 * - next button: [data-service-next]
 * - info region: [data-service-info] containing <p> and <a>
 * On load, a channel matching the URL hash section (e.g. #web) is
 * pre-selected, mirroring the reference alignService().
 */

interface ServiceChannel {
  name: string;
  route: string;
  cta: string;
  desc: string;
}

function motionAllowed(): boolean {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function parseServiceChannels(root: HTMLElement): ServiceChannel[] {
  // Preferred: JSON carried (HTML-escaped) on the root's data attribute
  // by ServiceShowroom.astro. Fallback: a [data-service-data] JSON block.
  const raw =
    root.dataset.serviceChannels ||
    root.querySelector("[data-service-data]")?.textContent;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ServiceChannel[]) : [];
  } catch {
    return [];
  }
}

/**
 * @param {ParentNode} [scope=document]
 * @returns {number} number of showrooms enhanced
 */
export function initServiceShowroom(scope: ParentNode = document): number {
  const roots = (
    scope instanceof Element && scope.matches?.("[data-service-showroom]")
      ? [scope]
      : [...scope.querySelectorAll("[data-service-showroom]")]
  ) as HTMLElement[];

  for (const root of roots) {
    if (root.dataset.enhanced === "service-showroom") continue;
    const channels = parseServiceChannels(root);
    const buttons = [...root.querySelectorAll<HTMLButtonElement>("[data-channel]")];
    const panels = [...root.querySelectorAll<HTMLElement>("[data-service-program]")];
    const info = root.querySelector<HTMLElement>("[data-service-info]");
    const infoText = info?.querySelector("p");
    const infoLink = info?.querySelector("a");
    const detail = root.querySelector("[data-service-detail]");
    const nextButton = root.querySelector<HTMLElement>("[data-service-next]");
    const tube = root.querySelector("[data-service-tube]");
    if (!channels.length || !buttons.length) continue;
    root.dataset.enhanced = "service-showroom";

    let channel = 0;

    function select(i: number, focus: boolean = false): void {
      const index = ((Number(i) || 0) % channels.length + channels.length) % channels.length;
      const changed = index !== channel;
      channel = index;
      const current = channels[channel];
      buttons.forEach((button, j) =>
        button.setAttribute("aria-pressed", String(j === channel)),
      );
      panels.forEach((panel, j) => {
        panel.hidden = j !== channel;
      });
      if (detail) {
        detail.setAttribute("href", current.route);
        detail.setAttribute("aria-label", "Ver el servicio de " + current.name);
      }
      if (infoText) infoText.textContent = current.desc;
      if (infoLink) {
        infoLink.textContent = current.cta;
        infoLink.setAttribute("href", current.route);
      }
      if (changed && tube && motionAllowed() && typeof tube.animate === "function") {
        tube.getAnimations?.().forEach((animation) => animation.cancel());
        tube.animate(
          [
            { opacity: 0.44, transform: "scaleY(.05)" },
            { opacity: 1, transform: "scaleY(1.04)", offset: 0.58 },
            { opacity: 1, transform: "scaleY(1)" },
          ],
          { duration: 270, easing: "ease-out" },
        );
      }
      // Text-change animation for the info copy/CTA swap.
      if (changed && info && motionAllowed() && typeof info.animate === "function") {
        info.animate(
          [
            { opacity: 0, transform: "translateY(10px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 340, easing: "cubic-bezier(.22,1,.36,1)" },
        );
      }
      if (nextButton) {
        nextButton.title =
          "Cambiar a " + channels[(channel + 1) % channels.length].name;
      }
      if (focus) buttons[channel]?.focus({ preventScroll: true });
    }

    buttons.forEach((button, i) => {
      button.addEventListener("click", () => select(i));
      button.addEventListener("keydown", (event) => {
        const keys: Record<string, number> = {
          ArrowDown: (i + 1) % channels.length,
          ArrowRight: (i + 1) % channels.length,
          ArrowUp: (i + channels.length - 1) % channels.length,
          ArrowLeft: (i + channels.length - 1) % channels.length,
          Home: 0,
          End: channels.length - 1,
        };
        if (Object.hasOwn(keys, event.key)) {
          event.preventDefault();
          select(keys[event.key], true);
        }
      });
    });

    nextButton?.addEventListener("click", () => select(channel + 1));

    // Reference alignService(): honour a section hash such as #web / #nfc.
    const hashIndex = channels.findIndex(
      (entry) => entry.route === window.location.hash,
    );
    select(hashIndex >= 0 ? hashIndex : 0);
  }
  return roots.length;
}
