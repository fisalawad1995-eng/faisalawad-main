import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

/*
 * Content-Security-Policy.
 * The page is statically prerendered, so Next's inline bootstrap scripts can't carry a
 * per-request nonce; 'unsafe-inline' is therefore required for scripts. Every other
 * source is locked to this origin. Dev mode additionally needs 'unsafe-eval' for HMR,
 * so the policy is only applied to production builds.
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  ...(isProd ? [{ key: "Content-Security-Policy", value: csp }] : []),
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // The résumé changes rarely but must update when replaced: revalidate daily.
        source: "/:file(Faisal_Awad_Resume\\.(?:pdf|docx))",
        headers: [{ key: "Cache-Control", value: "public, max-age=0, s-maxage=86400, must-revalidate" }],
      },
    ];
  },
};

export default nextConfig;
