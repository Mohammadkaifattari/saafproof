import type { Level, PointType } from "./heat";
import type { Kind, PublicPile, Status } from "./kinds";
import { UNSAFE_ITEMS, type ItemId } from "./marks";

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

export const ITEM_WORDS: Record<ItemId, string> = {
  kachra: "Kachra",
  raakh: "Raakh ya jalne ke nishan",
  pani: "Ganda pani",
  gaad: "Gaad ya keechar",
  janwar: "Mara hua janwar",
  dhakkan: "Khula gutter",
};

export const leftWords = (left: readonly ItemId[]) => left.map((id) => ITEM_WORDS[id]).join(", ");

/** The reason this place belongs to the authority, in words they can act on. */
export function problemWords(pile: Pick<PublicPile, "kind" | "hazards" | "left">): string {
  const unsafe = pile.left.filter((id) => UNSAFE_ITEMS.includes(id));
  if (unsafe.length > 0) return leftWords(unsafe);
  if (pile.hazards.includes("sharp")) return "Kachre mein toota sheesha ya nokeeli cheez";
  return KIND_WORDS[pile.kind];
}

export const LEVEL_WORDS: Record<Level, { short: string; title: string; advice: string }> = {
  kam: {
    short: "Kam",
    title: "Garmi kam hai",
    advice: "Pani phir bhi saath rakhein.",
  },
  ehtiyat: {
    short: "Ehtiyat",
    title: "Garmi hai, ehtiyat karein",
    advice: "Pani saath rakhein aur beech beech mein saye mein baithein.",
  },
  zyada: {
    short: "Zyada",
    title: "Garmi se hoshiyar",
    advice:
      "Akele kaam na karein. Bar bar pani piyein aur saye mein baithein. Chakkar aaye to foran ruk jayein.",
  },
  khatra: {
    short: "Khatra",
    title: "Garmi se hoshiyar, khatra hai",
    advice:
      "Abhi safai na karein. Subah sawere ya shaam ko karein. Chakkar ya ulti aaye to foran saye mein jayein aur madad bulayein.",
  },
};

export const POINT_WORDS: Record<PointType, string> = { pani: "Pani", saya: "Saya" };

export const ERROR_WORDS = {
  photo_missing: "Pehle tasveer lein.",
  photo_bad: "Ye tasveer nahi khuli. Doosri tasveer lein.",
  photo_big: "Ye tasveer bohat bari hai. Doosri tasveer lein.",
  kind_missing: "Batayein ke ye kya hai.",
  place_missing: "Jagah batayein: naqshe par nishan lagayein ya qareeb ki mashhoor jagah likhein.",
  name_missing: "Apna naam likhein.",
  taken: "Ye safai kisi aur ne le li hai.",
  already_clean: "Ye jagah saaf ho chuki hai.",
  idara_only: "Ye sarkari idare ka kaam hai. Khud saaf na karein.",
  not_found: "Ye jagah nahi mili.",
  claim_lost: "Ye safai ab aap ke naam nahi hai.",
  same_photo: "Ye wahi purani tasveer hai. Safai ke baad nayi tasveer lein.",
  marks_missing: "Batayein ke kachra saaf hua ya nahi.",
  too_many: "Aaj yahan se bohat dafa ho chuka hai. Kal dobara koshish karein.",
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

export function hoursLeftWords(iso: string, now = Date.now()): string {
  const hours = Math.round((Date.parse(iso) - now) / 3_600_000);
  return hours < 1 ? "ek ghante se kam" : `${hours} ghante`;
}

export function timeWords(iso: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000));
  if (minutes < 2) return "Abhi abhi";
  if (minutes < 60) return `${minutes} minute pehle`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ghante pehle`;
  return `${Math.floor(hours / 24)} din pehle`;
}
