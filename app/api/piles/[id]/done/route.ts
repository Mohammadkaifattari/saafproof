import { randomBytes } from "node:crypto";
import { z } from "zod";
import { readTokenHash } from "@/lib/browser-token";
import { savedView } from "@/lib/compare";
import { connectDb } from "@/lib/db";
import { underDailyLimit } from "@/lib/limits";
import { HAALS, ITEM_IDS, joinVoices, resultOf } from "@/lib/marks";
import { Pile, type PileRow } from "@/lib/models";
import { BadPhotoError, deletePhoto, readPhotoForm, uploadPhoto } from "@/lib/photo";
import { isOldPhoto, myClaim } from "@/lib/piles";
import { errorName, fail } from "@/lib/server";

const DONE_PER_DAY = 200;

const marks = z
  .array(z.object({ id: z.enum(ITEM_IDS), haal: z.enum(HAALS) }))
  .max(ITEM_IDS.length)
  .refine((items) => new Set(items.map((item) => item.id)).size === items.length)
  .refine((items) => items.some((item) => item.id === "kachra"));

function readMarks(value: FormDataEntryValue | null) {
  try {
    return marks.safeParse(JSON.parse(String(value))).data;
  } catch {
    return undefined;
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const read = await readPhotoForm(request);
  if ("error" in read) return fail(read.error, read.status);
  const items = readMarks(read.form.get("items"));
  if (!items) return fail("marks_missing", 400);

  let publicId: string | undefined;
  try {
    const tokenHash = await readTokenHash();
    if (!tokenHash) return fail("claim_lost", 403);
    await connectDb();

    const row = await Pile.findOne(myClaim(id, tokenHash)).lean<PileRow>();
    if (!row) return fail("claim_lost", 403);
    if (isOldPhoto(row, read.sha256)) return fail("same_photo", 400);
    // Gemini's answer comes from our own store, never from the browser.
    const ai = await savedView(row.photo!.sha256, read.sha256);
    if (ai?.sameSpot === "no") return fail("other_place", 400);
    if (!(await underDailyLimit(request, "done", DONE_PER_DAY))) return fail("too_many", 429);

    const result = resultOf(joinVoices(items, ai?.items));
    publicId = await uploadPhoto(read.bytes, `${id}-${randomBytes(6).toString("base64url")}`);
    // Check the claim again in the same step that saves, because the upload takes a while.
    const saved = await Pile.findOneAndUpdate(
      myClaim(id, tokenHash),
      {
        $push: {
          attempts: {
            at: new Date(),
            name: row.claim!.name,
            photo: { publicId, sha256: read.sha256 },
            items,
            result,
            ...(ai && { ai }),
          },
        },
        $set: { status: result, volunteerOk: result !== "idara" },
        $unset: { claim: 1 },
      },
      { returnDocument: "after" },
    ).lean<PileRow>();
    if (!saved) {
      await deletePhoto(publicId).catch(() => {});
      return fail("claim_lost", 403);
    }
    return Response.json({ status: result });
  } catch (error) {
    if (error instanceof BadPhotoError) return fail("photo_bad", 400);
    // Keep the photo here: the save may have worked even though its answer was lost.
    console.error("done failed:", errorName(error));
    return fail("busy", 503);
  }
}
