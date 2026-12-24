import { Limit } from "./models";
import { signedHash } from "./server";

const DAY_MS = 86_400_000;

/** Count one use for this IP today. False once `max` is passed. */
export async function underDailyLimit(request: Request, action: string, max: number) {
  // Vercel sets this header itself, so a visitor cannot fake it there.
  const ip = (request.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const day = new Date().toISOString().slice(0, 10);
  const row = await Limit.findOneAndUpdate(
    { _id: `${action}:${day}:${signedHash(ip)}` },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(Date.now() + 2 * DAY_MS) } },
    { upsert: true, returnDocument: "after" },
  ).lean();
  return (row?.count ?? 0) <= max;
}
