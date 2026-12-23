import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: "Freyja",
    description: "Serviced workcation homes for women.",
    start_url: "/",
    display: "browser",
    background_color: "#f4efe9",
    theme_color: "#f4efe9",
    icons: [192, 512].map((size) => ({
      src: `/brand/app-icon-${size}.png`,
      sizes: `${size}x${size}`,
      type: "image/png",
    })),
  };
}
