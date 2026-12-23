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
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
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
