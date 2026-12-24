import { z } from "zod";
import type { Heat } from "./heat";

const KEEP_MS = 15 * 60 * 1000;
const KEEP_MAX = 300;

const answer = z.object({
  current: z.object({
    time: z.string().regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/),
    temperature_2m: z.number(),
    apparent_temperature: z.number(),
  }),
  daily: z.object({ apparent_temperature_max: z.array(z.number()).min(1) }),
});

// Kept in memory rather than the fetch cache, which may hand out an old answer once after a quiet
// night. Hours-old weather must never look live.
const kept = new Map<string, { until: number; heat: Heat }>();

export async function loadHeat(lat: number, lng: number): Promise<Heat> {
  // Two decimals is about a kilometre, so one street shares one answer.
  const place = { latitude: lat.toFixed(2), longitude: lng.toFixed(2) };
  const key = `${place.latitude},${place.longitude}`;
  const known = kept.get(key);
  if (known && known.until > Date.now()) return known.heat;

  const query = new URLSearchParams({
    ...place,
    current: "temperature_2m,apparent_temperature,relative_humidity_2m",
    daily: "apparent_temperature_max",
    timezone: "Asia/Karachi",
    forecast_days: "1",
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error("Weather failed");
  const { current, daily } = answer.parse(await response.json());
  const heat: Heat = {
    feels: Math.round(current.apparent_temperature),
    temp: Math.round(current.temperature_2m),
    feelsMax: Math.round(daily.apparent_temperature_max[0]),
    // The service answers in Karachi time without saying so.
    at: new Date(`${current.time}:00+05:00`).toISOString(),
  };
  if (kept.size >= KEEP_MAX) kept.clear();
  kept.set(key, { until: Date.now() + KEEP_MS, heat });
  return heat;
}
