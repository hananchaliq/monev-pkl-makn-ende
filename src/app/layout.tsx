import type { Metadata } from "next";
import { JetBrains_Mono, Onest, Schibsted_Grotesk } from "next/font/google";
import { MonevProvider } from "@/lib/store";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const onest = Onest({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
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
