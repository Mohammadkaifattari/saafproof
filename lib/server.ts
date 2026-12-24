import { createHmac } from "node:crypto";
import type { ErrorCode } from "./words";

/** Only the error name goes to logs: driver messages can contain hosts and account names. */
export function errorName(error: unknown): string {
  return error instanceof Error ? error.name : "unknown";
}

export function fail(code: ErrorCode, status: number): Response {
  return Response.json({ error: code }, { status });
}

/** Keyed hash, so stored IP addresses and browser tokens cannot be read back. */
export function signedHash(value: string): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is missing");
  return createHmac("sha256", secret).update(value).digest("hex");
}
