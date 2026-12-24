"use client";

import { useMemo, useState } from "react";
import { findMe, type Point } from "@/lib/browser";
import { useT } from "@/lib/lang";
import { useHeat, useHeatDemo } from "@/lib/use-heat";
import { useWide } from "@/lib/use-wide";
import { MASJID_NOTE, POINT_WORDS, distanceWords, pointName } from "@/lib/words";
import { HeatNow } from "./HeatNow";
import { NearPoints } from "./NearPoints";
import { StreetMap } from "./StreetMap";

/** `start` is the place someone came from, so its water and shade are there at once. */
export function HeatView({ start }: { start: Point | null }) {
  const t = useT();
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
        title: t(...pointName(point)),
        note:
          point.type === "masjid"
            ? `${t(...MASJID_NOTE)} ${t(...distanceWords(point.distance))}`
            : `${t(...POINT_WORDS[point.type])}, ${t(...distanceWords(point.distance)).toLowerCase()}`,
        look: point.type,
      })),
    [points, t],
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
            label={t(
              "Naqsha: apni jagah batane ke liye dabayein",
              "Map: press to show where you are",
            )}
            pins={pins}
            me={me}
            onTap={(point) => {
              setMe(point);
              setPlaceFailed(false);
            }}
          />
        )}
        <section className="near" aria-labelledby="near-title">
          <h2 id="near-title">{t("Qareeb pani aur saya", "Water and shade nearby")}</h2>
          <div className="list-links">
            <button
              type="button"
              className="button button-quiet"
              onClick={takeMyPlace}
              disabled={placeBusy}
            >
              {placeBusy
                ? t("Thora intezar karein", "Please wait")
                : t("Main yahin hoon", "I am here")}
            </button>
            {!wide && (
              <button
                type="button"
                className="button button-quiet"
                aria-expanded={mapOpen}
                onClick={() => setMapOpen(!mapOpen)}
              >
                {mapOpen ? t("Naqsha band karein", "Close the map") : t("Naqsha kholein", "Open the map")}
              </button>
            )}
          </div>
          <p className="hint" role="status">
            {placeFailed
              ? t(
                  "Aap ki jagah nahi mili. Naqshe par apni jagah dabayein.",
                  "We could not find where you are. Press your place on the map.",
                )
              : me
                ? t("Jagah badalne ke liye naqshe par dabayein.", "Press on the map to change the place.")
                : t("Ya naqshe par apni jagah dabayein.", "Or press your place on the map.")}
          </p>
          {me && points && !failed && <NearPoints points={points} />}
        </section>
      </div>
    </div>
  );
}
