import type { NearPoint } from "@/lib/heat";
import { directionsUrl } from "@/lib/links";
import { MASJID_NOTE, POINT_WORDS, distanceWords } from "@/lib/words";

const WALK_METRES = 1000;

export function NearPoints({ points }: { points: NearPoint[] }) {
  const water = points.find((point) => point.type === "pani");
  return (
    <>
      {(!water || water.distance > WALK_METRES) && (
        <p className="note">
          {water ? "Sab se qareeb pani bhi paidal door hai." : "Qareeb pani ka nishan nahi mila."}{" "}
          <strong>Pani saath le kar jayein.</strong>
        </p>
      )}
      {points.length > 0 && (
        <>
          <ul className="points">
            {points.map((point) => (
              <li key={`${point.type}${point.lat}${point.lng}`}>
                <span className={`mark mark-${point.type}`}>{POINT_WORDS[point.type]}</span>
                <p>
                  <strong>{point.name}</strong>
                  <br />
                  {point.type === "masjid" && (
                    <>
                      {MASJID_NOTE}
                      <br />
                    </>
                  )}
                  {distanceWords(point.distance)}
                </p>
                <a
                  href={directionsUrl(point.lat, point.lng)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Raasta dekhein: ${point.name}`}
                >
                  Raasta
                </a>
              </li>
            ))}
          </ul>
          <p className="hint">OpenStreetMap se. Maujooda haalat ki tasdeeq nahi hui.</p>
        </>
      )}
    </>
  );
}
