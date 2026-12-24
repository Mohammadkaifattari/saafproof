"use client";

import { useMemo, useState } from "react";
import { findMe, type Point } from "@/lib/browser";
import { useHeat, useHeatDemo } from "@/lib/use-heat";
import { useWide } from "@/lib/use-wide";
import { MASJID_NOTE, POINT_WORDS, distanceWords } from "@/lib/words";
import { HeatNow } from "./HeatNow";
import { NearPoints } from "./NearPoints";
import { StreetMap } from "./StreetMap";

/** `start` is the place someone came from, so its water and shade are there at once. */
export function HeatView({ start }: { start: Point | null }) {
  const [me, setMe] = useState<Point | null>(start);
  const [placeBusy, setPlaceBusy] = useState(false);
  const [placeFailed, setPlaceFailed] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [demo, setDemo] = useHeatDemo();
  const { answer, failed, reload } = useHeat(me);
  const wide = useWide();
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
      // Without a place the map is the only way left to choose one.
      setMapOpen(true);
    } finally {
      setPlaceBusy(false);
    }
  }

  return (
    <div className="split split-heat">
      <HeatNow
        heat={failed ? null : answer?.heat}
        demo={demo}
        onDemo={setDemo}
        onRetry={reload}
      />
      <div className="heat-side">
        {(wide || mapOpen) && (
          <StreetMap
            label="Naqsha: apni jagah batane ke liye dabayein"
            pins={pins}
            me={me}
            onTap={(point) => {
              setMe(point);
              setPlaceFailed(false);
            }}
          />
        )}
        <section className="near" aria-labelledby="near-title">
          <h2 id="near-title">Qareeb pani aur saya</h2>
          <div className="list-links">
            <button
              type="button"
              className="button button-quiet"
              onClick={takeMyPlace}
              disabled={placeBusy}
            >
              {placeBusy ? "Thora intezar karein" : "Main yahin hoon"}
            </button>
            {!wide && (
              <button
                type="button"
                className="button button-quiet"
                aria-expanded={mapOpen}
                onClick={() => setMapOpen(!mapOpen)}
              >
                {mapOpen ? "Naqsha band karein" : "Naqsha kholein"}
              </button>
            )}
          </div>
          <p className="hint" role="status">
            {placeFailed
              ? "Aap ki jagah nahi mili. Naqshe par apni jagah dabayein."
              : me
                ? "Jagah badalne ke liye naqshe par dabayein."
                : "Ya naqshe par apni jagah dabayein."}
          </p>
          {me && points && !failed && <NearPoints points={points} />}
        </section>
      </div>
    </div>
  );
}
