// Shared by browser and server. No secrets here.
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

export const HAZARDS = ["sharp"] as const;
export type Hazard = (typeof HAZARDS)[number];

export const STATUSES = ["open", "claimed", "adhoora", "saaf", "idara"] as const;
export type Status = (typeof STATUSES)[number];

export const NISHANI_MIN = 3;
export const NISHANI_MAX = 120;
export const PHOTO_MAX_BYTES = 2_000_000;

export type PublicPile = {
  id: string;
  kind: Kind;
  volunteerOk: boolean;
  status: Status;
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
