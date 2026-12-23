import type { MetadataRoute } from "next";
import { homes } from "@/content/homes";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/the-freyja-way",
    "/homes",
    ...homes.map((home) => `/homes/${home.slug}`),
    "/living-with-us",
    "/faq",
    "/book",
    "/contact",
    "/cancellation-and-house-rules",
    "/privacy",
  ].map((path) => ({ url: `${siteUrl}${path}` }));
}
