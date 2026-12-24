import { z } from "zod";

// Number("") and Number(null) are 0, which would put a pile in the Atlantic Ocean.
const blankIsMissing = (value: unknown) => (value === null || value === "" ? undefined : value);
export const optionalNumber = (min: number, max: number) =>
  z.preprocess(blankIsMissing, z.coerce.number().min(min).max(max).optional());

export const place = { lat: optionalNumber(-90, 90), lng: optionalNumber(-180, 180) };
export const bothOrNeither = (v: { lat?: number; lng?: number }) =>
  (v.lat === undefined) === (v.lng === undefined);

const placeQuery = z.object(place).refine(bothOrNeither);

/** Read ?lat&lng. Undefined means the query is broken, an empty object means it is not there. */
export function readPlace(request: Request) {
  const params = new URL(request.url).searchParams;
  return placeQuery.safeParse({ lat: params.get("lat"), lng: params.get("lng") }).data;
}
