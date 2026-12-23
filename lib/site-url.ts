/**
 * Vercel reports the project's shortest custom domain here, which is
 * freyja.living, or a vercel.app address until a domain is connected.
 */
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** Overrides the address above, if the main domain ever needs to differ. */
const chosenUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");

export const siteUrl =
  chosenUrl || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");

/** Search engines are only invited in on the live site, at its own domain. */
export const isIndexable =
  process.env.VERCEL_ENV === "production" &&
  !new URL(siteUrl).hostname.endsWith(".vercel.app");
