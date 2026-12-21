import type { Metadata } from "next";
import localFont from "next/font/local";
import { MonevProvider } from "@/lib/store";
import "./globals.css";

const schibsted = localFont({
  src: "./fonts/schibsted-grotesk-latin.woff2",
  weight: "400 900",
  style: "normal",
  variable: "--font-display",
  display: "swap",
});

const onest = localFont({
  src: "./fonts/onest-latin.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-sans",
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
      className={`${schibsted.variable} ${onest.variable} ${jetbrains.variable}`}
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
