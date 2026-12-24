import { z } from "zod";
import { ensureTokenHash } from "@/lib/browser-token";
import { connectDb } from "@/lib/db";
import { NAME_MAX, NAME_MIN } from "@/lib/kinds";
import { underDailyLimit } from "@/lib/limits";
import { Pile, type PileRow } from "@/lib/models";
import { CLAIM_MS, currentStatus } from "@/lib/piles";
import { errorName, fail } from "@/lib/server";

const CLAIMS_PER_DAY = 200;
const claimBody = z.object({ name: z.string().trim().min(NAME_MIN).max(NAME_MAX) });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = claimBody.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("name_missing", 400);

  try {
    await connectDb();
    if (!(await underDailyLimit(request, "claim", CLAIMS_PER_DAY))) return fail("too_many", 429);
    const tokenHash = await ensureTokenHash();
    const now = new Date();

    // One atomic step: when two people press together, only one filter can still match.
    const claimed = await Pile.findOneAndUpdate(
      {
        _id: id,
        volunteerOk: true,
        $or: [
          { status: { $in: ["open", "adhoora"] } },
          { status: "claimed", "claim.expiresAt": { $lte: now } },
        ],
      },
      {
        $set: {
          status: "claimed",
          claim: {
            name: body.data.name,
            tokenHash,
            expiresAt: new Date(now.getTime() + CLAIM_MS),
          },
        },
      },
      { returnDocument: "after" },
    ).lean<PileRow>();
    if (claimed) return Response.json({ ok: true });

    const row = await Pile.findById(id).lean<PileRow>();
    if (!row) return fail("not_found", 404);
    if (!row.volunteerOk) return fail("idara_only", 403);
    const status = currentStatus(row);
    if (status === "saaf") return fail("already_clean", 409);
    // The first press worked but its answer got lost, so this press is a repeat.
    if (status === "claimed" && row.claim?.tokenHash === tokenHash) {
      return Response.json({ ok: true });
    }
    return fail("taken", 409);
  } catch (error) {
    console.error("claim failed:", errorName(error));
    return fail("busy", 503);
  }
}
