import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { signedHash } from "./server";

// A random slip of paper kept by the browser. Only its hash is stored with a claim.
export const TOKEN_COOKIE = "sp_browser";
export const TOKEN_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 180,
} as const;

export const newToken = () => randomBytes(32).toString("base64url");
export const isToken = (value: string | undefined): value is string =>
  value !== undefined && /^[\w-]{43}$/.test(value);

const hashOf = (token: string) => signedHash(`browser:${token}`);

export async function readTokenHash(): Promise<string | null> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  return isToken(token) ? hashOf(token) : null;
}

/** For route handlers only: pages cannot set cookies. */
export async function ensureTokenHash(): Promise<string> {
  const known = await readTokenHash();
  if (known) return known;
  const token = newToken();
  (await cookies()).set(TOKEN_COOKIE, token, TOKEN_OPTIONS);
  return hashOf(token);
}
