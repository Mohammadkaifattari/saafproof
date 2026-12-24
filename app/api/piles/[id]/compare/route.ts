import { readTokenHash } from "@/lib/browser-token";
import { comparePhotos, savedView } from "@/lib/compare";
import { connectDb } from "@/lib/db";
import { underDailyLimit } from "@/lib/limits";
import { Pile, type PileRow } from "@/lib/models";
import { readPhotoForm } from "@/lib/photo";
import { isOldPhoto, myClaim } from "@/lib/piles";
import { errorName, fail } from "@/lib/server";

// Gemini gets 45 seconds. The rest is for reading the photo and the database.
export const maxDuration = 60;

const COMPARES_PER_DAY = 60;

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const read = await readPhotoForm(request);
  if ("error" in read) return fail(read.error, read.status);

  let row: PileRow | null;
  try {
    const tokenHash = await readTokenHash();
    if (!tokenHash) return fail("claim_lost", 403);
    await connectDb();
    row = await Pile.findOne(myClaim(id, tokenHash)).lean<PileRow>();
    if (!row) return fail("claim_lost", 403);
    if (isOldPhoto(row, read.sha256)) return fail("same_photo", 400);

    const view = await savedView(row.photo!.sha256, read.sha256);
    if (view) return Response.json({ view, saved: true });
    // Past the limit the volunteer can still finish by marking it without Gemini.
    if (!(await underDailyLimit(request, "compare", COMPARES_PER_DAY))) return fail("ai_busy", 503);
  } catch (error) {
    console.error("compare failed:", errorName(error));
    return fail("busy", 503);
  }

  try {
    return Response.json({ view: await comparePhotos(row.photo!, read), saved: false });
  } catch (error) {
    console.error("compare without answer:", errorName(error));
    return fail("ai_busy", 503);
  }
}
