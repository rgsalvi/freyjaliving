import { site } from "@/content/site";

/**
 * Vercel reports one of the project's custom domains here, or a vercel.app
 * address until one is connected.
 */
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const hasOwnDomain = Boolean(vercelHost && !vercelHost.endsWith(".vercel.app"));

export const siteUrl = hasOwnDomain
  ? `https://${site.domain}`
  : vercelHost
    ? `https://${vercelHost}`
    : "http://localhost:3000";

/** Search engines are only invited in on the live site, at its own domain. */
export const isIndexable =
  hasOwnDomain && process.env.VERCEL_ENV === "production";

/** This deployment's own address, for links in emails and after payment. */
export const deploymentUrl =
  process.env.VERCEL_ENV === "preview"
    ? `https://${process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL}`
    : siteUrl;
