// What can be checked after a clean-up. Ids and states match system-prompt.txt.
export const ITEM_IDS = ["kachra", "raakh", "pani", "gaad", "janwar", "dhakkan"] as const;
export type ItemId = (typeof ITEM_IDS)[number];

export const HAALS = ["resolved", "remaining", "not_visible", "not_present"] as const;
export type Haal = (typeof HAALS)[number];

export type MarkedItem = { id: ItemId; haal: Haal };
export type Result = "saaf" | "adhoora" | "idara";

/** Dirty water, sludge, animal remains and an open manhole are never left to volunteers. */
export const UNSAFE_ITEMS: readonly ItemId[] = ["pani", "gaad", "janwar", "dhakkan"];

export function remainingIds(items: readonly MarkedItem[]): ItemId[] {
  return items.filter((item) => item.haal === "remaining").map((item) => item.id);
}

/** "Saaf" needs everything clearly gone. Something hidden in the photo is not proof. */
export function resultOf(items: readonly MarkedItem[]): Result {
  if (remainingIds(items).some((id) => UNSAFE_ITEMS.includes(id))) return "idara";
  const allClear = items.every((i) => i.haal === "resolved" || i.haal === "not_present");
  return allClear && items.some((i) => i.haal === "resolved") ? "saaf" : "adhoora";
}
