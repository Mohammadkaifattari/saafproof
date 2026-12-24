import { NextResponse, type NextRequest } from "next/server";
import { TOKEN_COOKIE, TOKEN_OPTIONS, isToken, newToken } from "@/lib/browser-token";

// Hand out the browser token when a pile is opened, before anyone claims it. If the answer to a
// claim is then lost on a weak connection, the same browser can still prove the claim is its own.
export function proxy(request: NextRequest) {
  const response = NextResponse.next();
  if (!isToken(request.cookies.get(TOKEN_COOKIE)?.value)) {
    response.cookies.set(TOKEN_COOKIE, newToken(), TOKEN_OPTIONS);
  }
  return response;
}

export const config = {
  matcher: [
    {
      source: "/pile/:id",
      // A late prefetch must not replace a token that is already in use.
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
