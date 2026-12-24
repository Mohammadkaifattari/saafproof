"use client";

import Link from "next/link";
import type { Point } from "@/lib/browser";
import { DEMO_FEELS, WALK_METRES, levelOf } from "@/lib/heat";
import { useT } from "@/lib/lang";
import { useHeat, useHeatDemo } from "@/lib/use-heat";
import { LEVEL_WORDS, distanceWords } from "@/lib/words";

/** The heat and the nearest water in one line, seen before someone takes a clean-up. */
export function ClaimHeat({ at }: { at: Point | null }) {
  const t = useT();
  const [demo, setDemo] = useHeatDemo();
  const { answer, failed, reload } = useHeat(at);
  if (!demo && !failed && !answer) {
    return (
      <p className="heat-line" role="status">
        {t("Garmi dekh rahe hain", "Checking the heat")}
      </p>
    );
  }

  const feels = demo ? DEMO_FEELS : failed ? undefined : answer?.heat?.feels;
  const level = feels === undefined ? null : levelOf(feels);
  const water = at && !failed ? answer?.points.find((point) => point.type === "pani") : undefined;

  return (
    <p className={`heat-line ${level === "khatra" ? "heat-line-khatra" : ""}`} role="status">
      {/* Only the way out is offered here. The demo is started from the Garmi page. */}
      {demo && (
        <>
          <span className="mark mark-demo">
            {t("Demo, asal mausam nahi", "Demo, not the real weather")}
          </span>
          <button type="button" className="link" onClick={() => setDemo(false)}>
            {t("Demo band karein", "Turn off the demo")}
          </button>
          <br />
        </>
      )}
      {level ? (
        <strong>
          {t(`${feels} degree`, `${feels} degrees`)}, {t(...LEVEL_WORDS[level].title).toLowerCase()}.
        </strong>
      ) : (
        <>
          <strong>{t("Mausam nahi mil saka.", "We could not get the weather.")}</strong>{" "}
          {t("Is ka matlab ye nahi ke garmi kam hai.", "This does not mean that the heat is low.")}{" "}
          <button type="button" className="link" onClick={reload}>
            {t("Dobara dekhein", "Try again")}
          </button>
        </>
      )}{" "}
      {water &&
        `${t("Pani", "Water is")} ${t(...distanceWords(water.distance)).toLowerCase()}.`}{" "}
      {(!water || water.distance > WALK_METRES) &&
        t("Pani saath le kar jayein.", "Take water with you.")}{" "}
      <Link className="link" href={at ? `/garmi?lat=${at.lat.toFixed(3)}&lng=${at.lng.toFixed(3)}` : "/garmi"}>
        {t("Dekhein", "See more")}
      </Link>
    </p>
  );
}
