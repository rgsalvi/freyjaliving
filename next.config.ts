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

/**
 * "on" takes real bookings, and needs live Razorpay keys. Until there are some,
 * visitors can try booking, clearly marked as a test. Set NEXT_PUBLIC_BOOKING to
 * "off" to show the enquiry form instead.
 */
function bookingMode() {
  const setting = process.env.NEXT_PUBLIC_BOOKING;
  if (setting === "off" || !process.env.DATABASE_URL) return "off";
  if (!process.env.RAZORPAY_KEY_ID?.startsWith("rzp_live_")) return "test";
  return setting === "on" ? "on" : "off";
}

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_BOOKING: bookingMode() },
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
