import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "True News | সত্য খবর, যাচাই করা খবর",
    short_name: "True News",
    description: "Bangla and English news from Bangladesh, verified.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#D40000",
    lang: "bn",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
    shortcuts: [
      { name: "সর্বশেষ", url: "/latest" },
      { name: "ই-পেপার", url: "/epaper" },
      { name: "English", url: "/en" },
    ],
  };
}
