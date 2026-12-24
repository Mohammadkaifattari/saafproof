// Shared by browser and server. No secrets here.
import type { AiView, ItemId, Result } from "./marks";

export const KINDS = [
  "kachra",
  "jala_kachra",
  "gaad",
  "gutter",
  "janwar",
  "tibbi",
  "manhole",
] as const;
export type Kind = (typeof KINDS)[number];

export const HAZARDS = ["sharp", "medical", "sewage", "smoke", "animal", "open_hole"] as const;
export type Hazard = (typeof HAZARDS)[number];

export const MATERIALS = ["plastic", "kaghaz", "gatta", "sheesha", "dhaat"] as const;
export type Recyclable = { name: string; material: (typeof MATERIALS)[number] };
export const RECYCLABLES_MAX = 6;

/** What Gemini saw in the report photo. */
export type Look = {
  kind: Kind | "none" | "unsure";
  hazards: Hazard[];
  recyclables: Recyclable[];
};

export const STATUSES = ["open", "claimed", "adhoora", "saaf", "idara"] as const;
export type Status = (typeof STATUSES)[number];

export const KARACHI = { lat: 24.8607, lng: 67.0011 };

export const NISHANI_MIN = 3;
export const NISHANI_MAX = 120;
export const NAME_MIN = 2;
export const NAME_MAX = 30;
export const PHOTO_MAX_BYTES = 2_000_000;

export type PublicPile = {
  id: string;
  kind: Kind;
  hazards: Hazard[];
  recyclables: Recyclable[];
  volunteerOk: boolean;
  status: Status;
  /** What the latest clean-up left behind. */
  left: ItemId[];
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  nishani: string;
  photoUrl: string;
  thumbUrl: string;
  distance: number | null;
  createdAt: string;
  demo: boolean;
};

export type PublicAttempt = {
  at: string;
  name: string;
  photoUrl: string;
  result: Result;
  /** What is still there, from the volunteer and the photo together. */
  left: ItemId[];
  /** What the volunteer alone said is still there. */
  saidLeft: ItemId[];
  /** Null when Gemini gave no answer. */
  ai: AiView | null;
};

export type PileDetail = PublicPile & {
  claim: { name: string; until: string; mine: boolean } | null;
  attempts: PublicAttempt[];
};
