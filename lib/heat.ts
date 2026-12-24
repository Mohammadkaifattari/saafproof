// Shared by browser and server.
export const LEVELS = ["kam", "ehtiyat", "zyada", "khatra"] as const;
export type Level = (typeof LEVELS)[number];

/** Bands on "feels like", based on the US weather service heat index. */
export function levelOf(feels: number): Level {
  if (feels < 27) return "kam";
  if (feels < 32) return "ehtiyat";
  if (feels < 41) return "zyada";
  return "khatra";
}

/** Water further than this is too far to walk to in the heat. */
export const WALK_METRES = 1000;

/** Shown only behind the demo switch and always labelled. Never live weather. */
export const DEMO_FEELS = 43;

export type Heat = {
  feels: number;
  temp: number;
  /** Highest "feels like" expected today. */
  feelsMax: number;
  /** When the weather service measured this. */
  at: string;
};

export type PointType = "pani" | "masjid" | "saya";
export type NearPoint = {
  name: string;
  type: PointType;
  lat: number;
  lng: number;
  distance: number;
};

export type HeatAnswer = {
  /** Null when the weather could not be loaded. That is not the same as safe. */
  heat: Heat | null;
  points: NearPoint[];
};
