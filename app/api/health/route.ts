import { connectDb } from "@/lib/db";
import { errorName } from "@/lib/server";
import { withLimit } from "@/lib/with-limit";

export const dynamic = "force-dynamic";

async function pingDb() {
  const { connection } = await connectDb();
  if (!connection.db) throw new Error("No database on connection");
  await connection.db.command({ ping: 1 });
}

export async function GET() {
  try {
    await withLimit(pingDb(), 10_000);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("health failed:", errorName(error));
    return Response.json({ ok: false }, { status: 503 });
  }
}
