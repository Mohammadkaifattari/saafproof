import type { Level, PointType } from "./heat";
import type { Hazard, Kind, PublicPile, Recyclable, Status } from "./kinds";
import { remainingIds, UNSAFE_ITEMS, type AiView, type Haal, type ItemId } from "./marks";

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

export const HAZARD_WORDS: Record<Hazard, string> = {
  sharp: "toota sheesha ya nokeeli cheez",
  medical: "hospital ka kachra",
  sewage: "ganda pani ya gaad",
  smoke: "dhuan ya jala hua kachra",
  animal: "mara hua janwar",
  open_hole: "khula gutter",
};

export const MATERIAL_WORDS: Record<Recyclable["material"], string> = {
  plastic: "plastic",
  kaghaz: "kaghaz",
  gatta: "gatta",
  sheesha: "sheesha",
  dhaat: "loha ya dhaat",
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

/** On the slip a manhole is about its cover, so it needs its own words. */
export const SLIP_ITEM_WORDS: Record<ItemId, string> = {
  ...ITEM_WORDS,
  dhakkan: "Gutter ka dhakkan",
};

export const HAAL_WORDS: Record<"aam" | "dhakkan", Record<Haal, string>> = {
  aam: {
    resolved: "ab nahi hai",
    remaining: "abhi baqi hai",
    not_visible: "nazar nahi aaya",
    not_present: "nahi tha",
  },
  dhakkan: {
    resolved: "laga hua hai",
    remaining: "khula ya toota hua hai",
    not_visible: "nazar nahi aaya",
    not_present: "nahi tha",
  },
};

/** The street's side of the slip, from what Gemini saw. */
export function streetWords({ sameSpot, items }: AiView): { clean: boolean; words: string } {
  const left = remainingIds(items);
  if (sameSpot === "no") return { clean: false, words: "ye wo jagah nahi lagti" };
  if (left.length === 1 && left[0] === "kachra") {
    return { clean: false, words: "thora kachra baqi" };
  }
  if (left.length > 0) return { clean: false, words: `abhi baqi hai, ${leftWords(left)}` };
  if (items.find((item) => item.id === "kachra")?.haal === "not_visible") {
    return { clean: false, words: "kachra gaya ya nahi, nazar nahi aaya" };
  }
  return { clean: true, words: "haan, kachra ab nahi hai" };
}

/** The reason this place belongs to the authority, in words they can act on. */
export function problemWords(pile: Pick<PublicPile, "kind" | "hazards" | "left">): string {
  const unsafe = pile.left.filter((id) => UNSAFE_ITEMS.includes(id));
  if (unsafe.length > 0) return leftWords(unsafe);
  if (pile.kind !== "kachra" || pile.hazards.length === 0) return KIND_WORDS[pile.kind];
  return `Kachre mein ${pile.hazards.map((hazard) => HAZARD_WORDS[hazard]).join(", ")}`;
}

export const LEVEL_WORDS: Record<Level, { title: string; advice: string }> = {
  kam: {
    title: "Garmi kam hai",
    advice: "Pani phir bhi saath rakhein.",
  },
  ehtiyat: {
    title: "Garmi hai, ehtiyat karein",
    advice: "Pani saath rakhein aur beech beech mein saye mein baithein.",
  },
  zyada: {
    title: "Garmi se hoshiyar",
    advice:
      "Akele kaam na karein. Bar bar pani piyein aur saye mein baithein. Chakkar aaye to foran ruk jayein.",
  },
  khatra: {
    title: "Abhi safai na karein",
    advice:
      "Subah sawere ya shaam ko karein. Chakkar ya ulti aaye to foran saye mein jayein aur madad bulayein.",
  },
};

export const POINT_WORDS: Record<PointType, string> = {
  pani: "Pani",
  masjid: "Masjid",
  saya: "Saya",
};
export const MASJID_NOTE = "Masjid. Pani milne ka imkan hai, tasdeeq nahi hui.";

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
  other_place:
    "Ye wo jagah nahi lagti. Jahan se pehli tasveer li gayi thi, wahin se nayi tasveer lein.",
  ai_busy: "AI abhi masroof hai, aap khud bata dein.",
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

/** For a table, where the column already says that it is a distance. */
export const shortDistance = (metres: number) =>
  metres < 1000
    ? `${Math.max(50, Math.round(metres / 50) * 50)} meter`
    : `${(metres / 1000).toFixed(1)} kilometer`;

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
