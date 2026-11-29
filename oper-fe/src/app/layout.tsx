import type { Metadata, Viewport } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Intro, INTRO_SCRIPT } from "@/components/Intro";
import { Shell } from "@/components/Shell";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Oper · Jasa sehari-hari di sekitarmu",
  description: "Cari jasa di sekitarmu, bandingkan dengan bantuan AI, lalu chat langsung dengan penyedianya. Atau posting kebutuhan dan biarkan penyedia yang datang.",
  applicationName: "Oper",
  appleWebApp: { capable: true, title: "Oper", statusBarStyle: "default" },
  openGraph: { title: "Oper", description: "Jasa sehari-hari di sekitarmu: cari, tanya AI, chat penyedianya.", images: ["/brand/oper-maskable.svg"] },
};

export const viewport: Viewport = {
  themeColor: "#F0603F",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning className={`${jakarta.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      </head>
      <body>
        <Intro />
        <StoreProvider>
          <Shell>{children}</Shell>
        </StoreProvider>
      </body>
    </html>
  );
}
