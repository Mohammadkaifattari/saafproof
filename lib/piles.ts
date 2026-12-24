import type { Hazard, Kind, PileDetail, PublicPile, Status } from "./kinds";
import { joinVoices, remainingIds } from "./marks";
import type { PileRow } from "./models";
import { photoUrl } from "./photo";

export const CLAIM_MS = 24 * 60 * 60 * 1000;

/** Safety rule: volunteers get ordinary dry garbage with nothing sharp in it, and nothing else. */
export function isVolunteerOk(kind: Kind, hazards: readonly Hazard[]): boolean {
  return kind === "kachra" && hazards.length === 0;
}

/** A claim that ran out counts as free again, without anything having to clean it up. */
export function currentStatus(row: PileRow): Status {
  if (row.status !== "claimed") return row.status;
  if (row.claim && row.claim.expiresAt.getTime() > Date.now()) return "claimed";
  return row.attempts?.length ? "adhoora" : "open";
}

/** Matches only while this browser holds the claim. Compare and done both need it. */
export function myClaim(id: string, tokenHash: string) {
  return {
    _id: id,
    volunteerOk: true,
    status: "claimed" as const,
    "claim.tokenHash": tokenHash,
    "claim.expiresAt": { $gt: new Date() },
  };
}

/** An earlier photo of this place cannot show a new clean-up. */
export function isOldPhoto(row: PileRow, sha256: string): boolean {
  return [row.photo, ...(row.attempts ?? []).map((a) => a.photo)].some((p) => p?.sha256 === sha256);
}

const leftAfter = (attempt: PileRow["attempts"][number]) =>
  remainingIds(joinVoices(attempt.items, attempt.ai?.items));

/** The only shape that leaves the server. Photo hashes, storage ids and claim tokens stay behind. */
export function toPublicPile(row: PileRow & { distance?: number }): PublicPile {
  const [lng, lat] = row.loc?.coordinates ?? [];
  const { publicId } = row.photo!;
  const last = row.attempts?.at(-1);
  return {
    id: row._id,
    kind: row.kind,
    hazards: row.hazards ?? [],
    recyclables: (row.recyclables ?? []).map(({ name, material }) => ({ name, material })),
    volunteerOk: row.volunteerOk,
    status: currentStatus(row),
    left: last ? leftAfter(last) : [],
    lat: lat ?? null,
    lng: lng ?? null,
    accuracy: row.accuracy ?? null,
    nishani: row.nishani,
    photoUrl: photoUrl(publicId),
    // The list shows how the place looks now, so the newest photo.
    thumbUrl: photoUrl(last?.photo?.publicId ?? publicId, "thumb"),
    distance: row.distance ?? null,
    createdAt: row.createdAt.toISOString(),
    demo: row.demo,
  };
}

export function toPileDetail(row: PileRow, tokenHash: string | null): PileDetail {
  const pile = toPublicPile(row);
  const claim = pile.status === "claimed" ? row.claim : undefined;
  return {
    ...pile,
    claim: claim
      ? {
          name: claim.name,
          until: claim.expiresAt.toISOString(),
          mine: tokenHash !== null && claim.tokenHash === tokenHash,
        }
      : null,
    attempts: (row.attempts ?? []).map((attempt) => ({
      at: attempt.at.toISOString(),
      name: attempt.name,
      photoUrl: photoUrl(attempt.photo!.publicId),
      result: attempt.result,
      left: leftAfter(attempt),
      saidLeft: remainingIds(attempt.items),
      ai: attempt.ai
        ? {
            sameSpot: attempt.ai.sameSpot,
            items: attempt.ai.items.map(({ id, haal, wajah }) => ({ id, haal, wajah })),
          }
        : null,
    })),
  };
}
