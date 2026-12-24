import { WALK_METRES, type NearPoint } from "@/lib/heat";
import { useT } from "@/lib/lang";
import { directionsUrl } from "@/lib/links";
import { MASJID_NOTE, pointName, shortDistance } from "@/lib/words";

export function NearPoints({ points }: { points: NearPoint[] }) {
  const t = useT();
  const water = points.find((point) => point.type === "pani");
  return (
    <>
      {(!water || water.distance > WALK_METRES) && (
        <p>
          {water
            ? t("Sab se qareeb pani bhi paidal door hai.", "Even the nearest water is a long walk.")
            : t("Qareeb pani ka nishan nahi mila.", "No water point found nearby.")}{" "}
          <strong>{t("Pani saath le kar jayein.", "Take water with you.")}</strong>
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
                    {t(...pointName(point))}
                    {point.type === "saya" && t(", saya", ", shade")}
                  </strong>
                  {point.type === "masjid" && <span className="hint">{t(...MASJID_NOTE)}</span>}
                </p>
                <span>{t(...shortDistance(point.distance))}</span>
                <a
                  className="button-quiet"
                  href={directionsUrl(point.lat, point.lng)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${t("Raasta dekhein:", "Directions to")} ${t(...pointName(point))}`}
                >
                  {t("Raasta", "Directions")}
                </a>
              </li>
            ))}
          </ul>
          <p className="hint">
            {t(
              "OpenStreetMap se. Maujooda haalat ki tasdeeq nahi hui.",
              "From OpenStreetMap. Nobody has checked how these places are now.",
            )}
          </p>
        </>
      )}
    </>
  );
}
