/** @type {import('next').NextConfig} */

/**
 * Optional remote image host (e.g. a Supabase Storage project) so admin-uploaded
 * images can be served through next/image. Set NEXT_PUBLIC_SUPABASE_URL to enable.
 */
const remotePatterns = [];
if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
  try {
    const { hostname } = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
    remotePatterns.push({ protocol: "https", hostname, pathname: "/storage/v1/object/public/**" });
  } catch {}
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
 * are needed for Next.js hydration; 'unsafe-eval' only in development. Third-party
 * content includes Google Maps embed iframe, GTM, and GA4 telemetry.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://www.googletagmanager.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://www.googletagmanager.com https://*.google-analytics.com${imageHosts ? ` ${imageHosts}` : ""}`,
  "font-src 'self'",
  `connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com${isDev ? " ws: wss:" : ""}`,
  "frame-src https://www.google.com https://www.googletagmanager.com https://tagassistant.google.com",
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
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig = {
  experimental: {
    agentUpgrade: "security",
  },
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
      (process.env.NODE_ENV === "production" ? "https://support.sampannalibaug.com" : "http://localhost:5000");
    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
