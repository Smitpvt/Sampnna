import { type NextRequest, NextResponse } from "next/server";

/**
 * Runs before the `/api/*` rewrite to the Express API (see next.config.ts).
 *
 * The API trusts a visitor IP only from a request that carries the shared secret,
 * so this proxy:
 *  1. drops any x-sampann-* headers the browser sent (they can't be forged through us),
 *  2. adds the shared secret (server-side env, never sent to the browser), and
 *  3. on Vercel, adds the visitor IP as Vercel reports it. Vercel overwrites
 *     x-real-ip / x-forwarded-for at its edge, so on Vercel they are not
 *     client-controlled. Elsewhere no IP is forwarded.
 */
const PROXY_SECRET_HEADER = "x-sampann-proxy-secret";
const CLIENT_IP_HEADER = "x-sampann-client-ip";

function vercelClientIp(request: NextRequest): string | null {
  if (process.env.VERCEL !== "1") return null;
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real;
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
}

export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete(PROXY_SECRET_HEADER);
  headers.delete(CLIENT_IP_HEADER);

  const secret = process.env.PROXY_SHARED_SECRET;
  if (secret) {
    headers.set(PROXY_SECRET_HEADER, secret);
    const ip = vercelClientIp(request);
    if (ip) headers.set(CLIENT_IP_HEADER, ip);
  }

  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: "/api/:path*",
};
