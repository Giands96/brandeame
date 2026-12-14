import { Fragment, useState } from "react";
import type { CSSProperties } from "react";

/**
 * TimeMeterReact — React + TypeScript island replacing the vanilla
 * TimeMeter/time-meter.js pair. The old script scoped its queries to the
 * [data-time-meter] .knobs root while the totals and CTA live in the
 * sibling .receipt-zone, so updates silently no-op'd. State-driven
 * rendering removes that contract fragility. Markup, classes and copy
 * mirror the reference #tiempo meter-zone exactly; the CTA hands the
 * estimate sentence to the contact form via sessionStorage (the form
 * lives on /servicios in the multipage build).
 */

type MeterKey = "mins" | "times" | "days";

interface MeterValues {
  mins: number;
  times: number;
  days: number;
}

const KNOBS: { key: MeterKey; label: string; min: number; max: number }[] = [
  { key: "mins", label: "Minutos por tarea", min: 1, max: 60 },
  { key: "times", label: "Veces al día", min: 1, max: 60 },
  { key: "days", label: "Días por semana", min: 1, max: 7 },
];

function formatDuration(minutes: number): string {
  const total = Math.max(0, Math.round(minutes) || 0);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return [h ? `${h} h` : "", m ? `${m} min` : ""].filter(Boolean).join(" ");
}

interface Props {
  scopeHref?: string;
}

export default function TimeMeterReact({ scopeHref = "/servicios#alcance" }: Props) {
  const [values, setValues] = useState<MeterValues>({ mins: 5, times: 10, days: 6 });

  const daily = values.mins * values.times;
  const weekly = daily * values.days;
  const fourWeeks = weekly * 4;

  const estimateSentence = () =>
    "La tarea nos ocupa " +
    values.mins +
    " min por vez, " +
    values.times +
    (values.times === 1 ? " vez" : " veces") +
    " al día, " +
    values.days +
    (values.days === 1 ? " día" : " días") +
    " por semana. En cuatro semanas suma " +
    formatDuration(fourWeeks) +
    ". Me gustaría revisar qué pasos podemos simplificar.";

  const handleCtaClick = () => {
    try {
      window.sessionStorage.setItem("brandeame-time-context", estimateSentence());
    } catch {
      /* storage unavailable: the anchor still navigates */
    }
  };

  return (
    <div className="wrap split">
      <div className="meter-text">
        <div className="kicker">Calculadora de tiempo</div>
        <h2>
          Son solo<br />
          <em>cinco minutos.</em>
        </h2>
        <p>
          Hasta que lo haces diez veces al día. Piensa en una tarea que
          repites, como copiar pedidos o buscar comprobantes. Ajusta los
          valores a tu semana.
        </p>
        <div className="knobs">
          {KNOBS.map((knob) => {
            const value = values[knob.key];
            const progress = ((value - knob.min) / (knob.max - knob.min)) * 100;
            return (
              <Fragment key={knob.key}>
                <label htmlFor={knob.key}>
                  {knob.label}{" "}
                  <output htmlFor={knob.key}>{value}</output>
                </label>
                <input
                  id={knob.key}
                  type="range"
                  min={knob.min}
                  max={knob.max}
                  value={value}
                  style={{ "--progress": `${progress}%` } as CSSProperties}
                  onChange={(event) =>
                    setValues((prev) => ({
                      ...prev,
                      [knob.key]: event.target.valueAsNumber,
                    }))
                  }
                />
              </Fragment>
            );
          })}
        </div>
      </div>
      <div className="receipt-zone">
        <div className="receipt">
          <div className="receipt-name">BRANDEAME</div>
          <div className="receipt-info">Tiempo de trabajo</div>
          <div className="sum-row">
            <span>En un día</span>
            <b id="total-day">{formatDuration(daily)}</b>
          </div>
          <div className="sum-row">
            <span>En una semana</span>
            <b id="total-week">{formatDuration(weekly)}</b>
          </div>
          <div className="sum-total" aria-live="polite" aria-atomic="true">
            <span>En cuatro semanas</span>
            <strong id="total-month">{formatDuration(fourWeeks)}</strong>
          </div>
          <div aria-hidden="true" className="receipt-code"></div>
        </div>
        <p>
          Es el tiempo que ocupa la tarea. Para estimar el ahorro habría
          que probar el cambio.
        </p>
        <a href={scopeHref} className="btn" id="send-time" onClick={handleCtaClick}>
          Incluir en mi consulta
        </a>
      </div>
    </div>
  );
}
