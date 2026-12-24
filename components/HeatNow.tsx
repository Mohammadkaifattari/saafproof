"use client";

import { DEMO_FEELS, levelOf, type Heat } from "@/lib/heat";
import { LEVEL_WORDS, timeWords } from "@/lib/words";

type Props = {
  /** Undefined while loading, null when the weather could not be loaded. */
  heat: Heat | null | undefined;
  demo: boolean;
  onDemo: (on: boolean) => void;
  onRetry: () => void;
};

/** The colour of the whole panel says how bad the heat is, and the words say it too. */
export function HeatNow({ heat, demo, onDemo, onRetry }: Props) {
  const feels = demo ? DEMO_FEELS : heat?.feels;
  const level = feels === undefined ? null : levelOf(feels);

  return (
    <section className={`heat-panel dark split-stay ${level ? `heat-${level}` : ""}`}>
      <h1 className="sr-only">Garmi aur pani</h1>
      {demo && (
        <p>
          <span className="mark mark-demo">Demo, asal mausam nahi</span>
        </p>
      )}
      {level ? (
        <div role="status">
          <p className="heat-number">{feels}&deg;</p>
          <h2>{LEVEL_WORDS[level].title}</h2>
          <p>{LEVEL_WORDS[level].advice}</p>
          {!demo && heat && (
            <p className="hint">
              {heat.feels} degree jitni garmi mehsoos hogi. Asal mausam {heat.temp} degree. Aaj sab
              se zyada {heat.feelsMax} degree mehsoos hogi.{" "}
              <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
                Open-Meteo
              </a>{" "}
              se, {timeWords(heat.at).toLowerCase()}.
            </p>
          )}
        </div>
      ) : heat === undefined ? (
        <p role="status">Thora intezar karein</p>
      ) : (
        <div role="alert">
          <h2>Mausam nahi mil saka</h2>
          <p>
            Is ka matlab ye nahi ke garmi kam hai. Internet dekhein aur dobara dabayein.
          </p>
          <button type="button" className="button" onClick={onRetry}>
            Dobara dekhein
          </button>
        </div>
      )}
      <button
        type="button"
        className="button button-quiet"
        aria-pressed={demo}
        onClick={() => onDemo(!demo)}
      >
        {demo ? "Demo band karein" : `Garmi ka demo, ${DEMO_FEELS} degree`}
      </button>
    </section>
  );
}
