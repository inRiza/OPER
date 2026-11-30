import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist_Mono, Kalam, Young_Serif } from "next/font/google";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

const sans = Bricolage_Grotesque({ variable: "--font-app", subsets: ["latin"], axes: ["opsz", "wdth"] });
const serif = Young_Serif({ variable: "--ff-serif", subsets: ["latin"], weight: "400" });
const hand = Kalam({ variable: "--ff-hand", subsets: ["latin"], weight: ["400", "700"] });
const THEME_SCRIPT = `try{var p=location.pathname;var t=JSON.parse(localStorage.getItem("oper:v1")||"{}").theme;document.documentElement.dataset.theme=(p==="/"||p.indexOf("/masuk")===0)?"light":(t||"light")}catch(e){}`;

const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Oper – Jasa sehari-hari di sekitarmu",
  description: "Cari jasa di sekitarmu, bandingkan tarif dan jadwalnya, lalu chat langsung dengan penyedianya. Atau posting kebutuhan dan biarkan penyedia yang datang.",
  applicationName: "Oper",
  appleWebApp: { capable: true, title: "Oper", statusBarStyle: "default" },
  openGraph: { title: "Oper", description: "Jasa sehari-hari di sekitarmu: cari, bandingkan, chat penyedianya." },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ECEBE3" },
    { media: "(prefers-color-scheme: dark)", color: "#141B17" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning className={`${sans.variable} ${serif.variable} ${hand.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
