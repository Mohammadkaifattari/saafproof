import { connectDb } from "@/lib/db";
import { errorName } from "@/lib/server";
import { withLimit } from "@/lib/with-limit";

export const dynamic = "force-dynamic";

const NEEDED = [
  "MONGODB_URI",
  "MONGODB_DATABASE",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
  "AUTH_SECRET",
  "GEMINI_API_KEY",
  "GEMINI_MODEL",
];

async function pingDb() {
  const { connection } = await connectDb();
  if (!connection.db) throw new Error("No database on connection");
  await connection.db.command({ ping: 1 });
}

export async function GET() {
  // Names only, never values. "missing" was never set here, "empty" was saved blank.
  const missing = NEEDED.filter((name) => process.env[name] === undefined);
  const empty = NEEDED.filter((name) => process.env[name]?.trim() === "");
  if (missing.length || empty.length) {
    return Response.json({ ok: false, missing, empty }, { status: 503 });
  }

  try {
    await withLimit(pingDb(), 10_000);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("health failed:", errorName(error));
    return Response.json({ ok: false }, { status: 503 });
  }
}
