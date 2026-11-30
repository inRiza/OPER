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
    theme_color: "#048A24",
    background_color: "#F6F6F6",
    icons: [
      { src: "/brand/oper-mark.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/brand/oper-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Cari jasa", url: "/search" },
      { name: "Posting kebutuhan", url: "/need/new" },
      { name: "Chat", url: "/chat" },
    ],
  };
}
