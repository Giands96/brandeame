/**
 * Accordion animation for native <details data-accordion> groups (the
 * "#enredos" snag list). Native details toggle content instantly; here we
 * intercept the summary click and animate the element height with WAAPI
 * (same curve family as the site entrances), then settle into the native
 * open/closed state. Named groups (name="snag") stay exclusive: opening
 * one animates the others closed. Reduced-motion / manual motion-off
 * users keep the instant native behaviour. Missing WAAPI also falls
 * back to native toggling.
 */

const DURATION_MS = 360;
const EASING = "cubic-bezier(.22,1,.36,1)";

function motionAllowed(): boolean {
  return (
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !document.documentElement.classList.contains("motion-off")
  );
}

function animateHeight(
  details: HTMLDetailsElement,
  from: number,
  to: number,
  onDone: () => void,
): void {
  details.style.overflow = "hidden";
  const animation = details.animate(
    [{ height: `${from}px` }, { height: `${to}px` }],
    { duration: DURATION_MS, easing: EASING },
  );
  const finish = () => {
    details.style.height = "";
    details.style.overflow = "";
    delete details.dataset.animating;
    onDone();
  };
  animation.finished.then(finish, finish);
}

function closeDetails(details: HTMLDetailsElement): void {
  const summary = details.querySelector("summary");
  const from = details.offsetHeight;
  const to = summary ? summary.offsetHeight : 0;
  details.dataset.animating = "true";
  animateHeight(details, from, to, () => {
    details.open = false;
  });
}

function openDetails(details: HTMLDetailsElement): void {
  const summary = details.querySelector("summary");
  const summaryHeight = summary ? summary.offsetHeight : 0;
  details.open = true;
  details.dataset.animating = "true";
  animateHeight(details, summaryHeight, details.scrollHeight, () => {});
}

export function initAccordions(scope: ParentNode = document): number {
  const groups = (
    scope instanceof Element && scope.matches?.("details[data-accordion]")
      ? [scope]
      : [...scope.querySelectorAll("details[data-accordion]")]
  ) as HTMLDetailsElement[];

  for (const details of groups) {
    if (details.dataset.enhanced === "accordion") continue;
    const summary = details.querySelector("summary");
    if (!summary || typeof details.animate !== "function") continue;
    details.dataset.enhanced = "accordion";

    summary.addEventListener("click", (event) => {
      if (!motionAllowed()) return; // native instant toggle
      event.preventDefault();
      if (details.dataset.animating) return;

      if (details.open) {
        closeDetails(details);
        return;
      }

      // Exclusive named group: close siblings with the same name.
      if (details.name) {
        document
          .querySelectorAll<HTMLDetailsElement>(`details[data-accordion][name="${details.name}"]`)
          .forEach((sibling) => {
            if (sibling !== details && sibling.open && !sibling.dataset.animating) {
              closeDetails(sibling);
            }
          });
      }
      openDetails(details);
    });
  }
  return groups.length;
}
