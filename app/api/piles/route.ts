import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { HAZARDS, KINDS, NISHANI_MAX, NISHANI_MIN, PHOTO_MAX_BYTES } from "@/lib/kinds";
import { underDailyLimit } from "@/lib/limits";
import { Pile, type PileRow } from "@/lib/models";
import { BadPhotoError, deletePhoto, looksLikeJpeg, uploadPhoto } from "@/lib/photo";
import { isVolunteerOk, toPublicPile } from "@/lib/piles";
import { errorName, fail } from "@/lib/server";

export const dynamic = "force-dynamic";

const LIST_MAX = 100;
// High on purpose: a whole hall can share one Wi-Fi address.
const REPORTS_PER_DAY = 100;

// Number("") and Number(null) are 0, which would put a pile in the Atlantic Ocean.
const blankIsMissing = (value: unknown) => (value === null || value === "" ? undefined : value);
const optionalNumber = (min: number, max: number) =>
  z.preprocess(blankIsMissing, z.coerce.number().min(min).max(max).optional());

const place = { lat: optionalNumber(-90, 90), lng: optionalNumber(-180, 180) };
const bothOrNeither = (v: { lat?: number; lng?: number }) =>
  (v.lat === undefined) === (v.lng === undefined);

const listQuery = z.object(place).refine(bothOrNeither);

const reportForm = z
  .object({
    ...place,
    kind: z.enum(KINDS),
    hazards: z.array(z.enum(HAZARDS)).max(HAZARDS.length),
    accuracy: optionalNumber(0, 1_000_000),
    nishani: z.preprocess((v) => v ?? "", z.string().trim().max(NISHANI_MAX)),
  })
  .refine(bothOrNeither);

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const query = listQuery.safeParse({ lat: params.get("lat"), lng: params.get("lng") });
  if (!query.success) return fail("bad_request", 400);
  const { lat, lng } = query.data;

  try {
    await connectDb();
    await Pile.init();
    // Piles that are not safe for volunteers never reach this list.
    const safe = { volunteerOk: true };
    let rows: (PileRow & { distance?: number })[];
    if (lat === undefined || lng === undefined) {
      rows = await Pile.find(safe).sort({ createdAt: -1 }).limit(LIST_MAX).lean<PileRow[]>();
    } else {
      const near = await Pile.aggregate<PileRow & { distance: number }>([
        {
          $geoNear: {
            near: { type: "Point", coordinates: [lng, lat] },
            key: "loc",
            distanceField: "distance",
            spherical: true,
            query: safe,
          },
        },
        { $limit: LIST_MAX },
      ]);
      // $geoNear skips piles that only have a written landmark, so add them at the end.
      const unplaced = await Pile.find({ ...safe, loc: { $exists: false } })
        .sort({ createdAt: -1 })
        .limit(LIST_MAX - near.length || 1)
        .lean<PileRow[]>();
      rows = [...near, ...unplaced].slice(0, LIST_MAX);
    }
    return Response.json({ piles: rows.map(toPublicPile) });
  } catch (error) {
    console.error("list failed:", errorName(error));
    return fail("busy", 503);
  }
}

export async function POST(request: Request) {
  // Refuse oversized bodies before reading them. The extra room is for the other fields.
  if (Number(request.headers.get("content-length") ?? 0) > PHOTO_MAX_BYTES + 20_000) {
    return fail("photo_big", 413);
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("bad_request", 400);
  }

  const photo = form.get("photo");
  if (!(photo instanceof File) || photo.size === 0) return fail("photo_missing", 400);
  if (photo.size > PHOTO_MAX_BYTES) return fail("photo_big", 413);
  if (!form.get("kind")) return fail("kind_missing", 400);

  const parsed = reportForm.safeParse({
    kind: form.get("kind"),
    hazards: form.getAll("hazards"),
    lat: form.get("lat"),
    lng: form.get("lng"),
    accuracy: form.get("accuracy"),
    nishani: form.get("nishani"),
  });
  if (!parsed.success) return fail("bad_request", 400);
  const { kind, lat, lng, accuracy, nishani } = parsed.data;
  const hazards = [...new Set(parsed.data.hazards)];
  const hasPoint = lat !== undefined && lng !== undefined;
  if (!hasPoint && nishani.length < NISHANI_MIN) return fail("place_missing", 400);

  const bytes = Buffer.from(await photo.arrayBuffer());
  if (!looksLikeJpeg(bytes)) return fail("photo_bad", 400);

  let publicId: string | undefined;
  try {
    await connectDb();
    await Pile.init();
    if (!(await underDailyLimit(request, "report", REPORTS_PER_DAY))) return fail("too_many", 429);

    const id = randomBytes(9).toString("base64url");
    const volunteerOk = isVolunteerOk(kind, hazards);
    publicId = await uploadPhoto(bytes, id);
    const pile = await Pile.create({
      _id: id,
      kind,
      hazards,
      volunteerOk,
      status: volunteerOk ? "open" : "idara",
      ...(hasPoint && { loc: { type: "Point", coordinates: [lng, lat] }, accuracy }),
      nishani,
      photo: { publicId, sha256: createHash("sha256").update(bytes).digest("hex") },
    });
    return Response.json({ pile: toPublicPile(pile.toObject()) }, { status: 201 });
  } catch (error) {
    if (error instanceof BadPhotoError) return fail("photo_bad", 400);
    console.error("report failed:", errorName(error));
    // The photo went up but the report did not save, so do not leave the photo behind.
    if (publicId) await deletePhoto(publicId).catch(() => {});
    return fail("busy", 503);
  }
}
