/**
 * Contact clock — ported from BRANDEAME-referencia.html (updateClock +
 * eye tracking). Drives the .clock hands with real America/Lima time,
 * fills the adjacent <time> as HH:MM, and moves the pupils (--eyeX/--eyeY)
 * toward the pointer. No-ops when .clock is absent (every other page).
 */

export function initClock(scope: ParentNode = document): number {
  const clock = scope.querySelector<HTMLElement>(".clock");
  if (!clock || clock.dataset.enhanced === "clock") return 0;
  clock.dataset.enhanced = "clock";

  const timeEl =
    clock.closest(".time")?.querySelector("time") ??
    document.querySelector(".time time");
  const hourEl = clock.querySelector<HTMLElement>(".hour");
  const minuteEl = clock.querySelector<HTMLElement>(".minute");
  const secEl = clock.querySelector<HTMLElement>(".sec");

  const clockFormat = new Intl.DateTimeFormat("es-PE", {
    timeZone: "America/Lima",
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const motionAllowed = () =>
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !document.documentElement.classList.contains("motion-off");

  function updateClock() {
    if (document.hidden) return;
    const parts = Object.fromEntries(
      clockFormat
        .formatToParts(new Date())
        .filter((part) => part.type !== "literal")
        .map((part) => [part.type, part.value]),
    );
    const h = Number(parts.hour) || 0;
    const m = Number(parts.minute) || 0;
    const s = Number(parts.second) || 0;
    if (timeEl) timeEl.textContent = `${parts.hour}:${parts.minute}`;
    if (hourEl) hourEl.style.transform = `rotate(${h * 30 + m * 0.5}deg)`;
    if (minuteEl) minuteEl.style.transform = `rotate(${m * 6}deg)`;
    if (secEl) {
      secEl.hidden = !motionAllowed();
      secEl.style.transform = `rotate(${s * 6}deg)`;
    }
  }

  updateClock();
  window.setInterval(updateClock, 1000);

  const finePointer = window.matchMedia("(pointer: fine)");
  document.addEventListener(
    "pointermove",
    (event) => {
      if (!motionAllowed() || !finePointer.matches) return;
      const r = clock.getBoundingClientRect();
      const angle = Math.atan2(
        event.clientY - r.top - r.height * 0.31,
        event.clientX - r.left - r.width * 0.5,
      );
      clock.style.setProperty("--eyeX", `${Math.cos(angle) * 30}%`);
      clock.style.setProperty("--eyeY", `${Math.sin(angle) * 30}%`);
    },
    { passive: true },
  );

  return 1;
}
