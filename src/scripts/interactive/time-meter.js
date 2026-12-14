/**
 * TimeMeter behaviour — ported from BRANDEAME-referencia.html (#tiempo,
 * .meter-zone / .knobs / .receipt, and its estimate() + addContext() code).
 *
 * Computes only the task's occupied time (the reference makes no savings
 * claim): daily = minutes × times/day, weekly = daily × days/week,
 * four weeks = weekly × 4. No cost/pricing is invented.
 *
 * Enhancement contract (see TimeMeter.astro for markup/props):
 * - root: [data-time-meter]
 * - range inputs: [data-meter-input="mins"|"times"|"days"], each labelled
 *   with a <label for> containing an <output data-meter-output="…">
 * - totals: [data-meter-total="day"|"week"|"month"] (month is aria-live)
 * - CTA: [data-meter-send] ("Incluir en mi consulta", href="#alcance").
 *   On click it injects the estimate sentence into the ContactForm
 *   textarea #need (if present on the page) exactly like the reference
 *   addContext(): replaces its own previous sentence, respects maxlength,
 *   announces through #extra-brief, and dispatches a bubbling `input`
 *   event so the contact form hides any stale draft. If #need is absent
 *   the anchor simply navigates. The sentence is tracked on
 *   textarea.dataset.time so re-clicks never stack duplicates.
 */

export function formatDuration(minutes) {
  const total = Math.max(0, Math.round(minutes) || 0);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return [h ? h + " h" : "", m ? m + " min" : ""].filter(Boolean).join(" ");
}

/**
 * @param {ParentNode} [scope=document]
 * @returns {number} number of meters enhanced
 */
export function initTimeMeter(scope = document) {
  const roots =
    scope instanceof Element && scope.matches?.("[data-time-meter]")
      ? [scope]
      : [...scope.querySelectorAll("[data-time-meter]")];

  for (const root of roots) {
    if (root.dataset.enhanced === "time-meter") continue;
    const inputs = [...root.querySelectorAll("[data-meter-input]")];
    if (!inputs.length) continue;
    root.dataset.enhanced = "time-meter";

    const totalFor = (kind) => root.querySelector(`[data-meter-total="${kind}"]`);

    function estimate() {
      let minutes = 0;
      let times = 0;
      let days = 0;
      for (const input of inputs) {
        const value = input.valueAsNumber || 0;
        const output = input
          .closest("label")
          ?.querySelector("output, [data-meter-output]");
        if (output) output.textContent = String(value);
        const min = Number(input.min) || 0;
        const max = Number(input.max) || min || 1;
        input.style.setProperty(
          "--progress",
          (((value - min) / (max - min)) * 100) + "%",
        );
        if (input.dataset.meterInput === "mins") minutes = value;
        if (input.dataset.meterInput === "times") times = value;
        if (input.dataset.meterInput === "days") days = value;
      }
      const daily = minutes * times;
      const weekly = daily * days;
      const day = totalFor("day");
      const week = totalFor("week");
      const month = totalFor("month");
      if (day) day.textContent = formatDuration(daily);
      if (week) week.textContent = formatDuration(weekly);
      if (month) month.textContent = formatDuration(weekly * 4);
      return (
        "La tarea nos ocupa " + minutes + " min por vez, " + times +
        (times === 1 ? " vez" : " veces") + " al día, " + days +
        (days === 1 ? " día" : " días") + " por semana. En cuatro semanas suma " +
        formatDuration(weekly * 4) +
        ". Me gustaría revisar qué pasos podemos simplificar."
      );
    }

    for (const input of inputs) {
      input.addEventListener("input", estimate);
    }
    estimate();

    const send = root.querySelector("[data-meter-send]");
    send?.addEventListener("click", () => {
      const sentence = estimate();
      const note = document.getElementById("need");
      if (!note) {
        // Multipage: the form lives on /servicios#alcance — hand the
        // sentence over via sessionStorage; initContactForm applies it
        // on arrival. The anchor still navigates as the fallback.
        try {
          window.sessionStorage.setItem("brandeame-time-context", sentence);
        } catch {
          /* storage unavailable: anchor navigation still works */
        }
        return;
      }
      const extra = document.getElementById("extra-brief");
      const current = note.value.trim();
      const prior = note.dataset.time;
      if (current.includes(sentence)) return;
      const next = prior && current.includes(prior)
        ? current.replace(prior, sentence)
        : [current, sentence].filter(Boolean).join("\n\n");
      const maxLength = note.maxLength > 0 ? note.maxLength : 800;
      if (next.length <= maxLength) {
        note.value = next;
        note.dataset.time = sentence;
        note.dispatchEvent(new Event("input", { bubbles: true }));
        if (extra) {
          extra.textContent =
            "Añadimos el contexto a tu consulta. Puedes editarlo antes de copiar el mensaje.";
        }
      } else if (extra) {
        extra.textContent =
          "Tu texto ocupa el espacio disponible. Lo conservamos sin añadir más datos.";
      }
    });
  }
  return roots.length;
}
