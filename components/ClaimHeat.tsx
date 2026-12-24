"use client";

import type { Point } from "@/lib/browser";
import type { PointType } from "@/lib/heat";
import { useHeat, useHeatDemo } from "@/lib/use-heat";
import { DemoSwitch, HeatNow } from "./HeatNow";
import { NearPoints } from "./NearPoints";

/** The heat and the nearest water and shade, seen before someone takes a clean-up. */
export function ClaimHeat({ at }: { at: Point | null }) {
  const [demo, setDemo] = useHeatDemo();
  const { answer, failed, reload } = useHeat(at);
  const closest = (type: PointType) => answer?.points.find((point) => point.type === type);
  const points = [closest("pani"), closest("masjid"), closest("saya")].filter((point) => point !== undefined);

  return (
    <section aria-label="Garmi aur pani">
      <HeatNow heat={failed ? null : answer?.heat} demo={demo} onRetry={reload} />
      {/* Only the way out is offered here. The demo is started from the Garmi page. */}
      {demo && <DemoSwitch demo onChange={setDemo} />}
      {at === null ? (
        <p className="note">
          <strong>Pani saath le kar jayein.</strong> Is jagah ka nishan nahi laga, is liye qareeb
          pani nahi bata sakte.
        </p>
      ) : (
        answer && !failed && <NearPoints points={points} />
      )}
    </section>
  );
}
