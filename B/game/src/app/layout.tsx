import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PwaRegistration } from "@/components/pwa-registration";
import { SnowfallCanvas } from "@/components/snowfall-canvas";
import { Inter, Noto_Sans_TC } from "next/font/google";
import { cn } from "@/lib/utils";
import "./globals.css";
import "./modern.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-ui-inter", display: "swap" });
const notoSansTC = Noto_Sans_TC({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-noto-sans-tc",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Map｜社區安心守望",
  description: "以簡單、清楚的方式連結長者與社區關懷者。",
  manifest: "/manifest.webmanifest",
  applicationName: "Map 社區安心守望",
  appleWebApp: { capable: true, title: "Map 守望", statusBarStyle: "default" },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="zh-Hant" className={cn(inter.variable, notoSansTC.variable)}>
      <body className="font-sans antialiased"><PwaRegistration /><SnowfallCanvas />{children}</body>
    </html>
  );
}

