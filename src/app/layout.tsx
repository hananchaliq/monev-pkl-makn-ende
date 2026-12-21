import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { MonevProvider } from "@/lib/store";
import "./globals.css";

const bricolage = localFont({
  src: "./fonts/bricolage-grotesk-latin.woff2",
  weight: "200 800",
  style: "normal",
  variable: "--font-display",
  display: "swap",
});

const dmSans = localFont({
  src: [
    {
      path: "./fonts/dm-sans-latin.woff2",
      weight: "100 1000",
      style: "normal",
    },
    {
      path: "./fonts/dm-sans-italic-latin.woff2",
      weight: "100 1000",
      style: "italic",
    },
  ],
  variable: "--font-sans",
  display: "swap",
});

const fraunces = localFont({
  src: "./fonts/fraunces-italic-latin.woff2",
  weight: "100 900",
  style: "italic",
  variable: "--font-editorial",
  display: "swap",
});

const jetbrains = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  weight: "100 800",
  style: "normal",
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Monev PKL — MAKN Ende TP 2026/2027",
  description:
    "Sistem Monitoring dan Evaluasi Praktik Kerja Lapangan Madrasah Aliyah Kejuruan Negeri Ende.",
  appleWebApp: {
    title: "Monev PKL MAKN",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#15803d" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0b" },
  ],
};

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('makn-theme');if(s==='dark'){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${bricolage.variable} ${dmSans.variable} ${fraunces.variable} ${jetbrains.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <MonevProvider>{children}</MonevProvider>
      </body>
    </html>
  );
}
