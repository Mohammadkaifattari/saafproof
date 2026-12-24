"use client";

import { useMemo, useState } from "react";
import { findMe, type Point } from "@/lib/browser";
import { useHeat, useHeatDemo } from "@/lib/use-heat";
import { MASJID_NOTE, POINT_WORDS, distanceWords } from "@/lib/words";
import { DemoSwitch, HeatNow } from "./HeatNow";
import { NearPoints } from "./NearPoints";
import { StreetMap } from "./StreetMap";

export function HeatView() {
  const [me, setMe] = useState<Point | null>(null);
  const [placeBusy, setPlaceBusy] = useState(false);
  const [placeFailed, setPlaceFailed] = useState(false);
  const [demo, setDemo] = useHeatDemo();
  const { answer, failed, reload } = useHeat(me);
  const points = answer?.points;

  const pins = useMemo(
    () =>
      (points ?? []).map((point) => ({
        id: `${point.type}${point.lat}${point.lng}`,
        lat: point.lat,
        lng: point.lng,
        title: point.name,
        note:
          point.type === "masjid"
            ? `${MASJID_NOTE} ${distanceWords(point.distance)}`
            : `${POINT_WORDS[point.type]}, ${distanceWords(point.distance).toLowerCase()}`,
        look: point.type,
      })),
    [points],
  );

  async function takeMyPlace() {
    setPlaceBusy(true);
    setPlaceFailed(false);
    try {
      const { lat, lng } = await findMe();
      setMe({ lat, lng });
    } catch {
      setPlaceFailed(true);
    } finally {
      setPlaceBusy(false);
    }
  }

  return (
    <>
      <h1>Garmi aur pani</h1>
      <section>
        <HeatNow heat={failed ? null : answer?.heat} demo={demo} onRetry={reload} />
        <DemoSwitch demo={demo} onChange={setDemo} />
      </section>

      <section aria-labelledby="near-title">
        <h2 id="near-title">Qareeb pani aur saya</h2>
        <button
          type="button"
          className="button button-quiet"
          onClick={takeMyPlace}
          disabled={placeBusy}
        >
          {placeBusy ? "Thora intezar karein" : "Main yahin hoon"}
        </button>
        <p className="hint" role="status">
          {placeFailed
            ? "Aap ki jagah nahi mili. Naqshe par apni jagah dabayein."
            : me
              ? "Jagah badalne ke liye naqshe par dabayein."
              : "Ya naqshe par apni jagah dabayein."}
        </p>
        <StreetMap
          label="Naqsha: apni jagah batane ke liye dabayein"
          pins={pins}
          me={me}
          onTap={(point) => {
            setMe(point);
            setPlaceFailed(false);
          }}
        />
        {me && points && !failed && <NearPoints points={points} />}
      </section>
    </>
  );
}
