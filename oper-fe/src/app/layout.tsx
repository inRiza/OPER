import type { Metadata, Viewport } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

// Satu keluarga huruf: Plus Jakarta Sans (dirancang untuk identitas Jakarta), bersih dan akrab untuk semua umur.
const sans = Plus_Jakarta_Sans({ variable: "--font-app", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });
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
    { media: "(prefers-color-scheme: light)", color: "#F5F6F2" },
    { media: "(prefers-color-scheme: dark)", color: "#111714" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
