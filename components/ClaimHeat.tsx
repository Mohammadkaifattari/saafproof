"use client";

import Link from "next/link";
import type { Point } from "@/lib/browser";
import { DEMO_FEELS, WALK_METRES, levelOf } from "@/lib/heat";
import { useHeat, useHeatDemo } from "@/lib/use-heat";
import { LEVEL_WORDS, distanceWords } from "@/lib/words";

/** The heat and the nearest water in one line, seen before someone takes a clean-up. */
export function ClaimHeat({ at }: { at: Point | null }) {
  const [demo, setDemo] = useHeatDemo();
  const { answer, failed, reload } = useHeat(at);
  if (!demo && !failed && !answer) {
    return (
      <p className="heat-line" role="status">
        Garmi dekh rahe hain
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
          <span className="mark mark-demo">Demo, asal mausam nahi</span>
          <button type="button" className="link" onClick={() => setDemo(false)}>
            Demo band karein
          </button>
          <br />
        </>
      )}
      {level ? (
        <strong>
          {feels} degree, {LEVEL_WORDS[level].title.toLowerCase()}.
        </strong>
      ) : (
        <>
          <strong>Mausam nahi mil saka.</strong> Is ka matlab ye nahi ke garmi kam hai.{" "}
          <button type="button" className="link" onClick={reload}>
            Dobara dekhein
          </button>
        </>
      )}{" "}
      {water && `Pani ${distanceWords(water.distance).toLowerCase()}.`}{" "}
      {(!water || water.distance > WALK_METRES) && "Pani saath le kar jayein."}{" "}
      <Link className="link" href={at ? `/garmi?lat=${at.lat.toFixed(3)}&lng=${at.lng.toFixed(3)}` : "/garmi"}>
        Dekhein
      </Link>
    </p>
  );
}
