// src/app/manifest.ts
import type { MetadataRoute } from "next";
import { APP_DESCRIPTION, APP_NAME, APP_SHORT_NAME } from "@/config/brand";
import { PALETTE } from "@/config/palette";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: APP_SHORT_NAME,
    description: APP_DESCRIPTION,
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: PALETTE.chalk,
    theme_color: PALETTE.danfo,
    categories: ["education", "games"],
    shortcuts: [
      { name: "Snap a question", short_name: "Snap", url: "/snap", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Daily Challenge", short_name: "Daily", url: "/daily", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Mock Exams", short_name: "Exams", url: "/exam-hall", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Homework Helper", short_name: "Help", url: "/help", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
