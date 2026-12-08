import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PlantPath",
    short_name: "PlantPath",
    description: "Plant-based Indian meal planning, cooking and nutrition companion",
    start_url: "/",
    display: "standalone",
    background_color: "#F6F2E8",
    theme_color: "#2F5233",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
