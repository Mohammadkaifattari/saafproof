"use client";

import { DEMO_FEELS, levelOf, type Heat } from "@/lib/heat";
import { useT } from "@/lib/lang";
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
  const t = useT();
  const feels = demo ? DEMO_FEELS : heat?.feels;
  const level = feels === undefined ? null : levelOf(feels);

  return (
    <section className={`heat-panel dark split-stay ${level ? `heat-${level}` : ""}`}>
      <h1 className="sr-only">{t("Garmi aur pani", "Heat and water")}</h1>
      {demo && (
        <p>
          <span className="mark mark-demo">
            {t("Demo, asal mausam nahi", "Demo, not the real weather")}
          </span>
        </p>
      )}
      {level ? (
        <div role="status">
          <p className="heat-number">{feels}&deg;</p>
          <h2>{t(...LEVEL_WORDS[level].title)}</h2>
          <p>{t(...LEVEL_WORDS[level].advice)}</p>
          {!demo && heat && (
            <p className="hint">
              {t(
                `${heat.feels} degree jitni garmi mehsoos hogi. Asal mausam ${heat.temp} degree. Aaj sab se zyada ${heat.feelsMax} degree mehsoos hogi.`,
                `It feels like ${heat.feels} degrees. The real temperature is ${heat.temp}. Today it will feel like ${heat.feelsMax} at most. From`,
              )}{" "}
              <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
                Open-Meteo
              </a>
              {t(" se", "")}, {t(...timeWords(heat.at)).toLowerCase()}.
            </p>
          )}
        </div>
      ) : heat === undefined ? (
        <p role="status">{t("Thora intezar karein", "Please wait")}</p>
      ) : (
        <div role="alert">
          <h2>{t("Mausam nahi mil saka", "We could not get the weather")}</h2>
          <p>
            {t(
              "Is ka matlab ye nahi ke garmi kam hai. Internet dekhein aur dobara dabayein.",
              "This does not mean that the heat is low. Check your internet and press again.",
            )}
          </p>
          <button type="button" className="button" onClick={onRetry}>
            {t("Dobara dekhein", "Try again")}
          </button>
        </div>
      )}
      <button
        type="button"
        className="button button-quiet"
        aria-pressed={demo}
        onClick={() => onDemo(!demo)}
      >
        {demo
          ? t("Demo band karein", "Turn off the demo")
          : t(`Garmi ka demo, ${DEMO_FEELS} degree`, `Heat demo, ${DEMO_FEELS} degrees`)}
      </button>
    </section>
  );
}
