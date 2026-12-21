"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n/locale";
import { MES_COPY } from "@/lib/i18n/mes-walkthrough";
import styles from "./mes-walkthrough.module.css";

const parts = Array.from({ length: 12 }, (_, index) => {
  const row = Math.floor(index / 4);
  const column = index % 4;
  return { index, x: 98 + 28 * (column - row), y: 41 + 12 * (column + row) };
});

function Bushing() {
  return (
    <g fill="#151519">
      <path d="M-14 -3v3a14 6 0 0 0 28 0v-3" />
      <ellipse cy="-3" rx="14" ry="6" />
      <path d="M-10 -14v11a10 4.4 0 0 0 20 0v-11" />
      <ellipse cy="-14" rx="10" ry="4.4" fill="#372c24" />
      <ellipse cy="-14" rx="5" ry="2.2" fill="#0f0f11" />
      <path d="M-7.5 -11v10m2.5-9V0M8-11v10" strokeOpacity=".4" />
    </g>
  );
}

function OrderGraphic({ step }: { step: number }) {
  return (
    <svg className={styles.graphic} viewBox="0 0 224 128" fill="none" stroke="currentColor"
      strokeWidth="1.15" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {step === 1 ? (
        <g>
          <path d="M20 76h184M112 6v116" strokeDasharray="3 5" opacity=".45" />
          <g transform="translate(112 88) scale(3.3)" strokeWidth=".45"><Bushing /></g>
          <path d="M66 89v28m92-28v28m-92-5h92m-86-3-6 3 6 3m80-6 6 3-6 3M148 42h37m-24 47h24m-4-47v47m-3-41 3-6 3 6m-6 35 3 6 3-6" opacity=".65" />
        </g>
      ) : step === 2 ? (
        <g>
          <circle cx="112" cy="64" r="54" opacity=".35" />
          <circle cx="112" cy="64" r="46" strokeDasharray="1 3.82" opacity=".5" />
          <path d="M112 64 65.23 37A54 54 0 0 1 158.77 37Z" fill="currentColor" fillOpacity=".14" />
          <path d="M65.23 37A54 54 0 0 1 158.77 37" strokeWidth="3" />
          <path d="M112 64V27m-59 37h10m98 0h10m-59 49v10" />
          <circle cx="112" cy="64" r="3" fill="currentColor" />
        </g>
      ) : (
        <g>
          <defs><g id="mes-demo-bushing"><Bushing /></g></defs>
          <path d="M14 53v6l112 48 84-36v-6L98 17Z" fill="#1c1b1c" opacity=".65" />
          <path d="m14 53 112 48 84-36m-84 36v6" opacity=".65" />
          <path d="m42 41 112 48M70 29l112 48M42 65l84-36M70 77l84-36M98 89l84-36"
            strokeDasharray="2 3" opacity=".32" />
          {parts.map(({ x, y, index }) => (
            <use key={index} href="#mes-demo-bushing" x={x} y={y}
              opacity={step === 3 && index >= 8 ? .24 : 1} />
          ))}
          {step === 0 && (
            <path d="M10 62l112 48m-113-43 2-9m109 57 4-9m7 4 84-36m-86 32 4 8m80-44 4 8"
              opacity=".6" />
          )}
          {step === 4 && (
            <g strokeWidth="2">
              <circle cx="184" cy="88" r="17" fill="#29221d" />
              <path d="m176 88 5 5 10-11" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
}

export function MesWalkthrough({ locale }: { locale: Locale }) {
  const [step, setStep] = useState(0);
  const copy = MES_COPY[locale];
  const length = copy.labels.length;
  const last = step === length - 1;
  const mass = (grams: number) => <bdi>{grams} {copy.grams}</bdi>;
  const values = [copy.quantity, <>12 × {mass(18)} = {mass(216)}</>, "P-02 · 10:00–14:00", "8 / 12", "12 / 12"];

  return (
    <div className={styles.panel}>
      <div className={styles.head}>
        <span>{copy.demo}</span>
        <span dir="ltr" className={styles.order}>MES / 024</span>
      </div>
      <div className={styles.steps} role="tablist" aria-label={copy.demo}>
        {copy.labels.map((label, index) => (
          <button key={label} id={"mes-step-" + index} className={styles.tab}
            type="button" role="tab" aria-selected={index === step} aria-controls="mes-progress"
            tabIndex={index === step ? 0 : -1} aria-label={label} data-past={index < step || undefined}
            onClick={() => setStep(index)}
            onKeyDown={event => {
              const forward = locale === "ar" ? -1 : 1;
              const next = event.key === "ArrowRight" ? (index + forward + length) % length
                : event.key === "ArrowLeft" ? (index - forward + length) % length
                : event.key === "Home" ? 0 : event.key === "End" ? length - 1 : null;
              if (next == null) return;
              event.preventDefault();
              setStep(next);
              document.getElementById("mes-step-" + next)?.focus();
            }}>
            <span className={styles.marker} aria-hidden="true">0{index+1}</span>
            <span className={styles.tabName}>{label}</span>
          </button>
        ))}
      </div>
      <div id="mes-progress" className={styles.stage} role="tabpanel" aria-labelledby={"mes-step-" + step}>
        <OrderGraphic step={step} />
        <div className={styles.description} aria-live="polite" aria-atomic="true">
          <span className={styles.active}>{copy.labels[step]}</span>
          <strong dir={step === 0 ? undefined : "ltr"}>{values[step]}</strong>
          <p>{copy.captions[step]}</p>
        </div>
        <button className={styles.next} type="button" onClick={() => setStep((step + 1) % length)}>
          {last ? copy.restart : copy.next}
          <svg viewBox="0 0 20 20" width="18" height="18" stroke="currentColor" fill="none"
            strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={last ? "M3 3v5h5M3 8a7 7 0 1 1 1 7" : "M3 10h14m-6-6 6 6-6 6"} />
          </svg>
        </button>
      </div>
    </div>
  );
}
