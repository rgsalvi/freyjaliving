import type { NextConfig } from "next";
import { site } from "./content/site";

/** Other addresses that reach this site. Preview deployments are not listed. */
const otherHosts = [
  "freyjaliving.in",
  "www.freyjaliving.in",
  "freyja.living",
  "www.freyja.living",
  "freyjaliving.vercel.app",
];

const nextConfig: NextConfig = {
  // Previews show booking, so it can be tried there. The live site shows it only
  // when NEXT_PUBLIC_BOOKING is "on".
  env: {
    NEXT_PUBLIC_BOOKING:
      process.env.NEXT_PUBLIC_BOOKING ||
      (process.env.VERCEL_ENV === "preview" ? "on" : "off"),
  },
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // The pictures inside booking emails, read from disk when one is sent.
  outputFileTracingIncludes: { "/*": ["./email-images/*"] },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      ...otherHosts.map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host.replaceAll(".", "\\.") }],
        destination: `https://${site.domain}/:path*`,
        permanent: true,
      })),
      { source: "/homes/siolim-goa", destination: "/homes", permanent: true },
      {
        source: "/homes/siolim-apartment",
        destination: "/homes/marigold",
        permanent: true,
      },
      {
        source: "/homes/siolim-villa",
        destination: "/homes/enso-villa",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
