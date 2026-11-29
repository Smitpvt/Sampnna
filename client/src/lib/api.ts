import "server-only";

export const API_BASE_URL =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "production" ? "https://support.sampannalibaug.com" : "http://localhost:5000");

type ApiResponse<T> = { ok: true; data: T } | { ok: false; error: { code: string; message: string } };

/**
 * Helper to fetch typed data from the backend API service.
 * Returns null if the backend is unreachable or returns an error response.
 * Server-side only: it sends the shared proxy secret, which must never reach a browser.
 */
export async function fetchApi<T>(path: string, init?: RequestInit): Promise<T | null> {
  const url = path.startsWith("http")
    ? path
    : `${API_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;

  try {
    // Allow up to 8 seconds for remote cloud database responses (e.g. cross-continental Supabase pooler)
    const signal = init?.signal ?? AbortSignal.timeout(8000);
    const headers = new Headers(init?.headers);
    // Only ever send the secret to our own API, never to another absolute URL.
    if (process.env.PROXY_SHARED_SECRET && url.startsWith(`${API_BASE_URL}/`)) headers.set("x-sampann-proxy-secret", process.env.PROXY_SHARED_SECRET);
    const res = await fetch(url, { ...init, headers, signal });
    if (!res.ok) return null;
    const body = (await res.json()) as ApiResponse<T>;
    if (body && body.ok) return body.data;
    return null;
  } catch {
    return null;
  }
}
