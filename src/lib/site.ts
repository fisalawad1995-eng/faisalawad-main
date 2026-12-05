/**
 * Canonical base URL of the deployed site, used for metadata, sitemap and robots.
 *
 * Resolution order:
 * 1. NEXT_PUBLIC_SITE_URL — set this to the production domain (e.g. https://faisalawad.dev).
 * 2. VERCEL_PROJECT_PRODUCTION_URL — provided automatically on Vercel.
 * 3. http://localhost:3000 for local development.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;

  return "http://localhost:3000";
}

export const siteUrl = resolveSiteUrl();
