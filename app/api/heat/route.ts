import { KARACHI } from "@/lib/kinds";
import type { HeatAnswer } from "@/lib/heat";
import { readPlace } from "@/lib/place";
import { nearPoints } from "@/lib/points";
import { errorName, fail } from "@/lib/server";
import { loadHeat } from "@/lib/weather";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const at = readPlace(request);
  if (!at) return fail("bad_request", 400);
  const { lat, lng } = at;
  const known = lat !== undefined && lng !== undefined;

  // Without a place, show the city's weather and no "nearest" points.
  const heat = await loadHeat(lat ?? KARACHI.lat, lng ?? KARACHI.lng).catch((error) => {
    console.error("weather failed:", errorName(error));
    return null;
  });
  return Response.json({ heat, points: known ? nearPoints(lat, lng) : [] } satisfies HeatAnswer);
}
