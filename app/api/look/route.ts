import { connectDb } from "@/lib/db";
import { underDailyLimit } from "@/lib/limits";
import { lookAtPhoto, savedLook } from "@/lib/look";
import { readPhotoForm } from "@/lib/photo";
import { errorName, fail } from "@/lib/server";

// Gemini gets 45 seconds. The rest is for reading the photo and the database.
export const maxDuration = 60;

const LOOKS_PER_DAY = 60;

export async function POST(request: Request) {
  const read = await readPhotoForm(request);
  if ("error" in read) return fail(read.error, read.status);
  try {
    await connectDb();
    const known = await savedLook(read.sha256);
    if (known) return Response.json({ look: known });
    if (!(await underDailyLimit(request, "look", LOOKS_PER_DAY))) return fail("ai_busy", 503);
    return Response.json({ look: await lookAtPhoto(read) });
  } catch (error) {
    // The report works without this, so every failure means the same: choose it yourself.
    console.error("look without answer:", errorName(error));
    return fail("ai_busy", 503);
  }
}
