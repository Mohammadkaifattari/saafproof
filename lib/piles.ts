import type { Hazard, Kind, PublicPile } from "./kinds";
import type { PileRow } from "./models";
import { photoUrl } from "./photo";

/** Safety rule: volunteers get ordinary dry garbage with nothing sharp in it, and nothing else. */
export function isVolunteerOk(kind: Kind, hazards: readonly Hazard[]): boolean {
  return kind === "kachra" && hazards.length === 0;
}

/** The only shape that leaves the server. Photo hashes and storage ids stay behind. */
export function toPublicPile(row: PileRow & { distance?: number }): PublicPile {
  const [lng, lat] = row.loc?.coordinates ?? [];
  const { publicId } = row.photo!;
  return {
    id: row._id,
    kind: row.kind,
    volunteerOk: row.volunteerOk,
    status: row.status,
    lat: lat ?? null,
    lng: lng ?? null,
    accuracy: row.accuracy ?? null,
    nishani: row.nishani,
    photoUrl: photoUrl(publicId),
    thumbUrl: photoUrl(publicId, "thumb"),
    distance: row.distance ?? null,
    createdAt: row.createdAt.toISOString(),
    demo: row.demo,
  };
}
