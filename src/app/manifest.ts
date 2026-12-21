import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Monev PKL — MAKN Ende TP 2026/2027",
    short_name: "Monev PKL",
    description:
      "Sistem Monitoring dan Evaluasi Praktik Kerja Lapangan resmi MAKN Ende.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f7f7",
    theme_color: "#15803d",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
