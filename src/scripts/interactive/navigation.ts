/**
 * Navigation menu behaviour — ported from BRANDEAME-referencia.html header
 * code (.menu-toggle + #principal): aria-expanded toggling, the `open`
 * class on the panel, Escape closes and returns focus to the toggle,
 * clicking a link inside the panel closes it, and clicking outside the
 * header closes it.
 *
 * The Astro header is owned by T1/Layout, so this script is attribute
 * driven and a no-op when the attributes are absent:
 * - toggle: [data-menu-toggle] (button; aria-expanded / aria-label are
 *   managed here — "Abrir menú" / "Cerrar menú", reference wording)
 * - panel: the element named by the toggle's aria-controls, or
 *   [data-nav] when aria-controls is absent.
 * The panel gets the `open` class; all visual styling stays with T1.
 */

function enhancePair(toggle: HTMLElement): void {
  if (toggle.dataset.enhanced === "navigation") return;
  const controls = toggle.getAttribute("aria-controls");
  const panel: HTMLElement | null =
    (controls && document.getElementById(controls)) ||
    document.querySelector<HTMLElement>("[data-nav]");
  if (!panel) return;
  toggle.dataset.enhanced = "navigation";

  function setOpen(isOpen: boolean): void {
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
    panel?.classList.toggle("open", isOpen);
  }

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  panel.addEventListener("click", (event) => {
    if ((event.target as Element | null)?.closest?.("a")) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (toggle.getAttribute("aria-expanded") !== "true") return;
    const header = toggle.closest("header");
    const insidePanel = panel.contains(event.target as Node | null);
    const insideHeader = header?.contains(event.target as Node | null);
    if (!insidePanel && !insideHeader) setOpen(false);
  });
}

/**
 * @param {ParentNode} [scope=document]
 * @returns {number} number of toggles enhanced
 */
export function initNavigation(scope: ParentNode = document): number {
  const toggles = [...scope.querySelectorAll<HTMLElement>("[data-menu-toggle]")];
  for (const toggle of toggles) enhancePair(toggle);
  return toggles.length;
}
