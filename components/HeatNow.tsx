"use client";

import { DEMO_FEELS, LEVELS, levelOf, type Heat } from "@/lib/heat";
import { LEVEL_WORDS, timeWords } from "@/lib/words";

type Props = {
  /** Undefined while loading, null when the weather could not be loaded. */
  heat: Heat | null | undefined;
  demo: boolean;
  onRetry: () => void;
};

export function HeatNow({ heat, demo, onRetry }: Props) {
  if (!demo && heat === undefined) return <p role="status">Thora intezar karein</p>;
  if (!demo && !heat) {
    return (
      <div className="error" role="alert">
        <p>
          <strong>Mausam nahi mil saka.</strong> Is ka matlab ye nahi ke garmi kam hai. Internet
          dekhein aur dobara dabayein.
        </p>
        <button type="button" className="button button-quiet" onClick={onRetry}>
          Dobara dekhein
        </button>
      </div>
    );
  }

  const feels = demo ? DEMO_FEELS : heat!.feels;
  const level = levelOf(feels);
  const words = LEVEL_WORDS[level];
  return (
    <div className="heat" role="status">
      {demo && (
        <p>
          <span className="mark mark-demo">Demo</span> Ye asal mausam nahi hai.
        </p>
      )}
      <p className="feels">
        <strong>{feels}</strong> degree jitni garmi mehsoos hogi
      </p>
      <ol className="bands" aria-label="Garmi kitni hai">
        {LEVELS.map((each) => (
          <li
            key={each}
            className={each === level ? `band-${each}` : undefined}
            aria-current={each === level ? "true" : undefined}
          >
            {LEVEL_WORDS[each].short}
          </li>
        ))}
      </ol>
      <h2>{words.title}</h2>
      <p>{words.advice}</p>
      {!demo && heat && (
        <p className="hint">
          Asal mausam {heat.temp} degree. Aaj sab se zyada {heat.feelsMax} degree mehsoos hogi.{" "}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Open-Meteo
          </a>{" "}
          se, {timeWords(heat.at).toLowerCase()}.
        </p>
      )}
    </div>
  );
}

export function DemoSwitch({ demo, onChange }: { demo: boolean; onChange: (on: boolean) => void }) {
  return (
    <button
      type="button"
      className="button button-quiet"
      aria-pressed={demo}
      onClick={() => onChange(!demo)}
    >
      {demo ? "Demo band karein" : `Garmi ka demo, ${DEMO_FEELS} degree`}
    </button>
  );
}
