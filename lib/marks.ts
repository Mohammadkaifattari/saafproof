// What can be checked after a clean-up. Ids and states match system-prompt.txt.
export const ITEM_IDS = ["kachra", "raakh", "pani", "gaad", "janwar", "dhakkan"] as const;
export type ItemId = (typeof ITEM_IDS)[number];

export const HAALS = ["resolved", "remaining", "not_visible", "not_present"] as const;
export type Haal = (typeof HAALS)[number];

export const SAME_SPOTS = ["yes", "no", "unsure"] as const;
export type SameSpot = (typeof SAME_SPOTS)[number];

export type MarkedItem = { id: ItemId; haal: Haal };
export type Result = "saaf" | "adhoora" | "idara";

/** What Gemini saw in the two photos. */
export type AiView = { sameSpot: SameSpot; items: (MarkedItem & { wajah: string })[] };

/** Dirty water, sludge, animal remains and an open manhole are never left to volunteers. */
export const UNSAFE_ITEMS: readonly ItemId[] = ["pani", "gaad", "janwar", "dhakkan"];

export function remainingIds(items: readonly MarkedItem[]): ItemId[] {
  return items.filter((item) => item.haal === "remaining").map((item) => item.id);
}

/**
 * Put the volunteer's marks and Gemini's together. A problem counts when either one sees it, and
 * only the photo can prove that the garbage is gone.
 */
export function joinVoices(
  said: readonly MarkedItem[],
  seen: readonly MarkedItem[] = [],
): MarkedItem[] {
  return ITEM_IDS.flatMap((id): MarkedItem[] => {
    const mine = said.find((item) => item.id === id)?.haal;
    const photo = seen.find((item) => item.id === id)?.haal;
    if (mine === "remaining" || photo === "remaining") return [{ id, haal: "remaining" }];
    if (id === "kachra" && photo === "not_visible") return [{ id, haal: photo }];
    return mine ? [{ id, haal: mine }] : [];
  });
}

/** "Saaf" needs everything clearly gone. Something hidden in the photo is not proof. */
export function resultOf(items: readonly MarkedItem[]): Result {
  if (remainingIds(items).some((id) => UNSAFE_ITEMS.includes(id))) return "idara";
  const allClear = items.every((i) => i.haal === "resolved" || i.haal === "not_present");
  return allClear && items.some((i) => i.haal === "resolved") ? "saaf" : "adhoora";
}
