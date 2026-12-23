const publicUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl =
  publicUrl || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");

/** Search engines are only invited in once the final address is configured. */
export const isIndexable =
  Boolean(publicUrl) && process.env.VERCEL_ENV !== "preview";
