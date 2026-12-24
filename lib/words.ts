import type { Kind, Status } from "./kinds";

// Every word the user sees for a kind, status or error. Taken from "Words on screen".
export const KIND_WORDS: Record<Kind, string> = {
  kachra: "Aam sookha kachra",
  jala_kachra: "Jala hua ya jalta kachra",
  gaad: "Naali ki gaad",
  gutter: "Gutter ka ganda pani",
  janwar: "Mara hua janwar",
  tibbi: "Hospital ka kachra, jaise sui ya patti",
  manhole: "Khula gutter, dhakkan nahi hai",
};

export const STATUS_WORDS: Record<Status, string> = {
  open: "Safai baqi hai",
  claimed: "Koi saaf kar raha hai",
  adhoora: "Thora kaam baqi",
  saaf: "Saaf ho gaya",
  idara: "Ye sarkari idare ka kaam hai",
};

export const ERROR_WORDS = {
  photo_missing: "Pehle kachre ki tasveer lein.",
  photo_bad: "Ye tasveer nahi khuli. Doosri tasveer lein.",
  photo_big: "Ye tasveer bohat bari hai. Doosri tasveer lein.",
  kind_missing: "Batayein ke ye kya hai.",
  place_missing: "Jagah batayein: naqshe par nishan lagayein ya qareeb ki mashhoor jagah likhein.",
  too_many: "Aaj yahan se bohat kachra dikhaya ja chuka hai. Kal dobara koshish karein.",
  bad_request: "Kuch reh gaya hai. Upar dekh kar dobara dabayein.",
  busy: "Internet dekhein aur dobara dabayein.",
} as const;
export type ErrorCode = keyof typeof ERROR_WORDS;

export function errorWords(code: unknown): string {
  return typeof code === "string" && code in ERROR_WORDS
    ? ERROR_WORDS[code as ErrorCode]
    : ERROR_WORDS.busy;
}

export function distanceWords(metres: number): string {
  if (metres < 100) return "Bilkul qareeb";
  if (metres < 1000) return `Taqreeban ${Math.round(metres / 50) * 50} meter door`;
  return `Taqreeban ${(metres / 1000).toFixed(1)} kilometer door`;
}

export function timeWords(iso: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000));
  if (minutes < 2) return "Abhi dikhaya gaya";
  if (minutes < 60) return `${minutes} minute pehle`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ghante pehle`;
  return `${Math.floor(hours / 24)} din pehle`;
}
