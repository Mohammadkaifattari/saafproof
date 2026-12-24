import type { Level, NearPoint, PointType } from "./heat";
import type { Hazard, Kind, PublicPile, Recyclable, Status } from "./kinds";
import { remainingIds, UNSAFE_ITEMS, type AiView, type Haal, type ItemId } from "./marks";

/** The same words in both languages, Roman Urdu first. On screen: t(...KIND_WORDS[kind]). */
export type Words = readonly [roman: string, english: string];

// Every word the user sees for a kind, status or error. Taken from "Words on screen".
export const KIND_WORDS: Record<Kind, Words> = {
  kachra: ["Aam sookha kachra", "Ordinary dry garbage"],
  jala_kachra: ["Jala hua ya jalta kachra", "Burnt or burning garbage"],
  gaad: ["Naali ki gaad", "Sludge from a drain"],
  gutter: ["Gutter ka ganda pani", "Dirty sewer water"],
  janwar: ["Mara hua janwar", "Dead animal"],
  tibbi: ["Hospital ka kachra, jaise sui ya patti", "Hospital waste, like needles or bandages"],
  manhole: ["Khula gutter, dhakkan nahi hai", "Open manhole, no cover"],
};

export const HAZARD_WORDS: Record<Hazard, Words> = {
  sharp: ["toota sheesha ya nokeeli cheez", "broken glass or something sharp"],
  medical: ["hospital ka kachra", "hospital waste"],
  sewage: ["ganda pani ya gaad", "sewer water or sludge"],
  smoke: ["dhuan ya jala hua kachra", "smoke or burnt garbage"],
  animal: ["mara hua janwar", "a dead animal"],
  open_hole: ["khula gutter", "an open manhole"],
};

export const MATERIAL_WORDS: Record<Recyclable["material"], Words> = {
  plastic: ["plastic", "plastic"],
  kaghaz: ["kaghaz", "paper"],
  gatta: ["gatta", "cardboard"],
  sheesha: ["sheesha", "glass"],
  dhaat: ["loha ya dhaat", "metal"],
};

export const STATUS_WORDS: Record<Status, Words> = {
  open: ["Safai baqi hai", "Needs cleaning"],
  claimed: ["Koi saaf kar raha hai", "Someone is cleaning it"],
  adhoora: ["Thora kaam baqi", "Some work left"],
  saaf: ["Saaf ho gaya", "Clean now"],
  idara: ["Ye sarkari idare ka kaam hai", "A job for the authority"],
};

export const ITEM_WORDS: Record<ItemId, Words> = {
  kachra: ["Kachra", "Garbage"],
  raakh: ["Raakh ya jalne ke nishan", "Ash or burn marks"],
  pani: ["Ganda pani", "Dirty water"],
  gaad: ["Gaad ya keechar", "Sludge or mud"],
  janwar: ["Mara hua janwar", "Dead animal"],
  dhakkan: ["Khula gutter", "Open manhole"],
};

const joined = (list: readonly Words[]): Words => [
  list.map(([roman]) => roman).join(", "),
  list.map(([, english]) => english).join(", "),
];

export const leftWords = (left: readonly ItemId[]) => joined(left.map((id) => ITEM_WORDS[id]));

export const hazardWords = (hazards: readonly Hazard[]) =>
  joined(hazards.map((hazard) => HAZARD_WORDS[hazard]));

/** On the slip a manhole is about its cover, so it needs its own words. */
export const SLIP_ITEM_WORDS: Record<ItemId, Words> = {
  ...ITEM_WORDS,
  dhakkan: ["Gutter ka dhakkan", "Manhole cover"],
};

const UNSEEN: Words = ["nazar nahi aaya", "could not be seen"];
const NEVER_THERE: Words = ["nahi tha", "was not there"];
export const HAAL_WORDS: Record<"aam" | "dhakkan", Record<Haal, Words>> = {
  aam: {
    resolved: ["ab nahi hai", "gone now"],
    remaining: ["abhi baqi hai", "still there"],
    not_visible: UNSEEN,
    not_present: NEVER_THERE,
  },
  dhakkan: {
    resolved: ["laga hua hai", "in place"],
    remaining: ["khula ya toota hua hai", "open or broken"],
    not_visible: UNSEEN,
    not_present: NEVER_THERE,
  },
};

/** The street's side of the slip, from what Gemini saw. */
export function streetWords({ sameSpot, items }: AiView): { clean: boolean; words: Words } {
  const left = remainingIds(items);
  if (sameSpot === "no") {
    return {
      clean: false,
      words: ["ye wo jagah nahi lagti", "this does not look like the same place"],
    };
  }
  if (left.length === 1 && left[0] === "kachra") {
    return { clean: false, words: ["thora kachra baqi", "some garbage is left"] };
  }
  if (left.length > 0) {
    const [roman, english] = leftWords(left);
    return { clean: false, words: [`abhi baqi hai, ${roman}`, `still there, ${english}`] };
  }
  if (items.find((item) => item.id === "kachra")?.haal === "not_visible") {
    return {
      clean: false,
      words: ["kachra gaya ya nahi, nazar nahi aaya", "cannot see if the garbage is gone"],
    };
  }
  return { clean: true, words: ["haan, kachra ab nahi hai", "yes, the garbage is gone"] };
}

/** The reason this place belongs to the authority, in words they can act on. */
export function problemWords(pile: Pick<PublicPile, "kind" | "hazards" | "left">): Words {
  const unsafe = pile.left.filter((id) => UNSAFE_ITEMS.includes(id));
  if (unsafe.length > 0) return leftWords(unsafe);
  if (pile.kind !== "kachra" || pile.hazards.length === 0) return KIND_WORDS[pile.kind];
  const [roman, english] = hazardWords(pile.hazards);
  return [`Kachre mein ${roman}`, `Garbage with ${english}`];
}

/** What the resident typed stays as it is. Only the names of our own sample places are changed. */
export function placeWords(pile: Pick<PublicPile, "kind" | "nishani" | "demo">): Words {
  if (!pile.nishani) return KIND_WORDS[pile.kind];
  if (!pile.demo) return [pile.nishani, pile.nishani];
  return [
    pile.nishani.replace("Misaali gali", "Namoona gali"),
    pile.nishani.replace("Misaali gali", "Sample street"),
  ];
}

export const LEVEL_WORDS: Record<Level, { title: Words; advice: Words }> = {
  kam: {
    title: ["Garmi kam hai", "The heat is low"],
    advice: ["Pani phir bhi saath rakhein.", "Still carry water with you."],
  },
  ehtiyat: {
    title: ["Garmi hai, ehtiyat karein", "It is hot, take care"],
    advice: [
      "Pani saath rakhein aur beech beech mein saye mein baithein.",
      "Carry water and rest in the shade now and then.",
    ],
  },
  zyada: {
    title: ["Garmi se hoshiyar rahein", "Beware of the heat"],
    advice: [
      "Akele kaam na karein. Bar bar pani piyein aur saye mein baithein. Chakkar aaye to foran ruk jayein.",
      "Do not work alone. Drink water often and rest in the shade. If you feel dizzy, stop at once.",
    ],
  },
  khatra: {
    title: ["Abhi safai na karein", "Do not clean now"],
    advice: [
      "Subah sawere ya shaam ko karein. Chakkar ya ulti aaye to foran saye mein jayein aur madad bulayein.",
      "Do it early in the morning or in the evening. If you feel dizzy or sick, go into the shade at once and call for help.",
    ],
  },
};

export const POINT_WORDS: Record<PointType, Words> = {
  pani: ["Pani", "Water"],
  masjid: ["Masjid", "Mosque"],
  saya: ["Saya", "Shade"],
};
export const MASJID_NOTE: Words = [
  "Masjid. Pani milne ka imkan hai, tasdeeq nahi hui.",
  "Mosque. It may have water, but nobody has checked.",
];

/** Our own names in data/points.json, for places that have none on OpenStreetMap. */
const UNNAMED: Record<string, string> = {
  "Pani ki jagah": "Water point",
  "Saye wali jagah": "Shaded place",
  Masjid: "Mosque",
};
export const pointName = ({ name }: Pick<NearPoint, "name">): Words => [name, UNNAMED[name] ?? name];

export const ERROR_WORDS = {
  photo_missing: ["Pehle tasveer lein.", "Take a photo first."],
  photo_bad: [
    "Ye tasveer nahi khuli. Doosri tasveer lein.",
    "This photo did not open. Take another one.",
  ],
  photo_big: [
    "Ye tasveer bohat bari hai. Doosri tasveer lein.",
    "This photo is too big. Take another one.",
  ],
  kind_missing: ["Batayein ke ye kya hai.", "Choose what this is."],
  place_missing: [
    "Jagah batayein: naqshe par nishan lagayein ya qareeb ki mashhoor jagah likhein.",
    "Say where it is: put a pin on the map or write a known place nearby.",
  ],
  name_missing: ["Apna naam likhein.", "Write your name."],
  taken: ["Ye safai kisi aur ne le li hai.", "Someone else has taken this clean-up."],
  already_clean: ["Ye jagah saaf ho chuki hai.", "This place is already clean."],
  idara_only: [
    "Ye sarkari idare ka kaam hai. Khud saaf na karein.",
    "This is a job for the authority. Do not clean it yourself.",
  ],
  not_found: ["Ye jagah nahi mili.", "We could not find this place."],
  claim_lost: [
    "Ye safai ab aap ke naam nahi hai.",
    "This clean-up is not in your name any more.",
  ],
  other_place: [
    "Ye wo jagah nahi lagti. Jahan se pehli tasveer li gayi thi, wahin se nayi tasveer lein.",
    "This does not look like the same place. Take the new photo from the spot of the first one.",
  ],
  ai_busy: ["AI abhi masroof hai, aap khud bata dein.", "The AI is busy, so please choose yourself."],
  same_photo: [
    "Ye wahi purani tasveer hai. Safai ke baad nayi tasveer lein.",
    "This is the same old photo. Take a new one after cleaning.",
  ],
  marks_missing: ["Batayein ke kachra saaf hua ya nahi.", "Say if the garbage is gone or not."],
  too_many: [
    "Aaj yahan se bohat dafa ho chuka hai. Kal dobara koshish karein.",
    "This was done too many times from here today. Try again tomorrow.",
  ],
  bad_request: [
    "Kuch reh gaya hai. Upar dekh kar dobara dabayein.",
    "Something is missing. Check above and press again.",
  ],
  busy: ["Internet dekhein aur dobara dabayein.", "Check your internet and press again."],
} as const satisfies Record<string, Words>;
export type ErrorCode = keyof typeof ERROR_WORDS;

export function errorWords(code: unknown): Words {
  return typeof code === "string" && code in ERROR_WORDS
    ? ERROR_WORDS[code as ErrorCode]
    : ERROR_WORDS.busy;
}

export function distanceWords(metres: number): Words {
  if (metres < 100) return ["Bilkul qareeb", "Very close"];
  if (metres < 1000) {
    const near = Math.round(metres / 50) * 50;
    return [`Taqreeban ${near} meter door`, `About ${near} metres away`];
  }
  const far = (metres / 1000).toFixed(1);
  return [`Taqreeban ${far} kilometer door`, `About ${far} kilometres away`];
}

/** For a table, where the column already says that it is a distance. */
export function shortDistance(metres: number): Words {
  if (metres < 1000) {
    const near = Math.max(50, Math.round(metres / 50) * 50);
    return [`${near} meter`, `${near} metres`];
  }
  const far = (metres / 1000).toFixed(1);
  return [`${far} kilometer`, `${far} kilometres`];
}

/** "1 hour", "2 hours" */
const count = (number: number, one: string) => `${number} ${one}${number === 1 ? "" : "s"}`;

const hoursTo = (iso: string, now: number) => Math.round((Date.parse(iso) - now) / 3_600_000);

/** Goes before "mein", where one hour is also "1 ghante". */
export function hoursLeftWords(iso: string, now = Date.now()): Words {
  const hours = hoursTo(iso, now);
  return hours < 1
    ? ["ek ghante se kam", "less than an hour"]
    : [`${hours} ghante`, count(hours, "hour")];
}

export function yourHoursWords(iso: string, now = Date.now()): Words {
  const hours = hoursTo(iso, now);
  if (hours < 1) {
    return ["Aap ke paas abhi ek ghante se kam hai.", "You have less than an hour left."];
  }
  return [
    `Aap ke paas abhi ${hours === 1 ? "1 ghanta hai" : `${hours} ghante hain`}.`,
    `You have ${count(hours, "hour")} left.`,
  ];
}

export function timeWords(iso: string, now = Date.now()): Words {
  const minutes = Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000));
  if (minutes < 2) return ["Abhi abhi", "Just now"];
  if (minutes < 60) return [`${minutes} minute pehle`, `${count(minutes, "minute")} ago`];
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return [`${hours} ${hours === 1 ? "ghanta" : "ghante"} pehle`, `${count(hours, "hour")} ago`];
  }
  const days = Math.floor(hours / 24);
  return [`${days} din pehle`, `${count(days, "day")} ago`];
}
