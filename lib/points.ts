import points from "@/data/points.json";
import type { NearPoint, PointType } from "./heat";

const NEAR_MAX_METRES = 10_000;
const EACH = 3;
const EARTH_METRES = 6_371_000;

function metresBetween(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((bLat - aLat) * rad) / 2) ** 2 +
    Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(((bLng - aLng) * rad) / 2) ** 2;
  return 2 * EARTH_METRES * Math.asin(Math.sqrt(h));
}

/** The closest known water points, then the closest shade. Water always comes first. */
export function nearPoints(lat: number, lng: number): NearPoint[] {
  const nearest = (type: PointType): NearPoint[] =>
    points
      .filter((point) => point.type === type)
      .map(({ name, lat: pLat, lng: pLng }) => ({
        name,
        type,
        lat: pLat,
        lng: pLng,
        distance: Math.round(metresBetween(lat, lng, pLat, pLng)),
      }))
      .filter((point) => point.distance <= NEAR_MAX_METRES)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, EACH);
  return [...nearest("pani"), ...nearest("saya")];
}
