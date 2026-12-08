import type { NextConfig } from "next";
import { legacyRedirects } from "./src/lib/legacy-redirects";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL) : undefined;
const supabaseHost = supabaseUrl?.hostname;
const supabaseOrigin = supabaseUrl?.origin;

// Optional analytics (see docs/MARKETING.md). Their hosts are allowed only when configured.
const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const plausibleSrc = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ? new URL(process.env.NEXT_PUBLIC_PLAUSIBLE_SRC ?? "https://plausible.io/js/script.js").origin : "";
const gaScript = gaId ? " https://www.googletagmanager.com" : "";
const gaConnect = gaId ? " https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com" : "";
const gaImg = gaId ? " https://*.google-analytics.com https://*.googletagmanager.com" : "";
const plausible = plausibleSrc ? ` ${plausibleSrc}` : "";

const csp = [
  "default-src 'self'",
  // Next.js inlines small bootstrapping scripts; 'unsafe-inline' is limited to scripts/styles from this origin.
  "script-src 'self' 'unsafe-inline'" + gaScript + plausible + (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""),
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${supabaseOrigin ? ` ${supabaseOrigin}` : ""}${gaImg}`,
  "font-src 'self'",
  `connect-src 'self'${supabaseOrigin ? ` ${supabaseOrigin}` : ""}${gaConnect}${plausible}`,
  "frame-src https://www.google.com https://maps.google.com",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  ...((process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://") ? ["upgrade-insecure-requests"] : []),
].join("; ");

const nextConfig: NextConfig = {
  // Cache Components is intentionally off: pages use ISR (revalidate) + tag-based
  // revalidation from the admin panel. See docs/ARCHITECTURE.md.
  cacheComponents: false,
  partialPrefetching: false,
  poweredByHeader: false,
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  reactStrictMode: true,
  serverExternalPackages: ["pg", "isomorphic-dompurify", "jsdom"],
  images: {
    formats: ["image/webp"], // AVIF encoding is CPU-heavy on serverless; WebP gives most of the benefit
    remotePatterns: supabaseUrl && supabaseHost
      ? [{ protocol: supabaseUrl.protocol.replace(":", "") as "http" | "https", hostname: supabaseHost, port: supabaseUrl.port, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
  experimental: {
    serverActions: { bodySizeLimit: "9mb" }, // media uploads (validated to ≤ 8 MB server-side)
  },
  async redirects() {
    return legacyRedirects.map((r) => ({ ...r, permanent: true }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
        ],
      },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "no-store" }] },
    ];
  },
};

export default nextConfig;

import('@opennextjs/cloudflare').then(m => m.initOpenNextCloudflareForDev());
