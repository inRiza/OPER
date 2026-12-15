import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Oper",
    short_name: "Oper",
    description: "Cari jasa di sekitarmu, bandingkan, dan chat penyedianya.",
    start_url: "/beranda?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    theme_color: "#F5F6F2",
    background_color: "#F5F6F2",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/brand/oper-mark.svg", sizes: "any", type: "image/svg+xml" },
    ],
    shortcuts: [
      { name: "Cari jasa", url: "/search" },
      { name: "Posting kebutuhan", url: "/need/new" },
      { name: "Chat", url: "/chat" },
    ],
  };
}
