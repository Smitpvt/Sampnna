import type { NextConfig } from "next";

/**
 * Optional remote image host (e.g. a Supabase Storage project) so admin-uploaded
 * images can be served through next/image. Set NEXT_PUBLIC_SUPABASE_URL to enable.
 */
const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [];
if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
  const { hostname } = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
  remotePatterns.push({ protocol: "https", hostname, pathname: "/storage/v1/object/public/**" });
}

// The API (Render) rejects /api requests without this secret in production, so a
// production deploy without it would break the forms: fail the build instead, and
// Vercel keeps serving the previous deployment.
if (process.env.VERCEL_ENV === "production" && !process.env.PROXY_SHARED_SECRET) {
  throw new Error("PROXY_SHARED_SECRET must be set for production builds (same value as on the API server).");
}

const isDev = process.env.NODE_ENV === "development";
const imageHosts = remotePatterns.map((p) => `https://${p.hostname}`).join(" ");

/**
 * Static CSP (no nonces, so pages stay statically rendered / ISR). Inline scripts
 * are needed for Next.js hydration; 'unsafe-eval' only in development. The only
 * third-party content is the Google Maps embed iframe.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${imageHosts ? ` ${imageHosts}` : ""}`,
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "frame-src https://www.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  ...(process.env.VERCEL ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Browsers ignore HSTS over plain HTTP (local dev). No includeSubDomains/preload:
  // those affect every subdomain and are hard to undo, so they need a separate decision.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: "security",
  } as NextConfig["experimental"] & { agentUpgrade?: string },
  devIndicators: false,
  poweredByHeader: false,
  // The homepage lists public/images/featured_dishes at render time (ISR), so ship the folder with it.
  outputFileTracingIncludes: { "/": ["./public/images/featured_dishes/**"] },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [480, 640, 828, 1080, 1280, 1600, 1920, 2400],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async rewrites() {
    const apiUrl =
      process.env.INTERNAL_API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:5000";
    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;

