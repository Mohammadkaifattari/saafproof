import { WALK_METRES, type NearPoint } from "@/lib/heat";
import { directionsUrl } from "@/lib/links";
import { MASJID_NOTE, shortDistance } from "@/lib/words";

export function NearPoints({ points }: { points: NearPoint[] }) {
  const water = points.find((point) => point.type === "pani");
  return (
    <>
      {(!water || water.distance > WALK_METRES) && (
        <p>
          {water ? "Sab se qareeb pani bhi paidal door hai." : "Qareeb pani ka nishan nahi mila."}{" "}
          <strong>Pani saath le kar jayein.</strong>
        </p>
      )}
      {points.length > 0 && (
        <>
          <ul className="points">
            {points.map((point) => (
              <li key={`${point.type}${point.lat}${point.lng}`}>
                <p>
                  <span className={`dot dot-${point.type}`} aria-hidden="true" />
                  <strong>
                    {point.name}
                    {point.type === "saya" && ", saya"}
                  </strong>
                  {point.type === "masjid" && <span className="hint">{MASJID_NOTE}</span>}
                </p>
                <span>{shortDistance(point.distance)}</span>
                <a
                  className="button-quiet"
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
