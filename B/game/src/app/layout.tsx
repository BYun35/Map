import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PwaRegistration } from "@/components/pwa-registration";
import "./globals.css";

export const metadata: Metadata = {
  title: "Map｜社區安心守望",
  description: "以簡單、清楚的方式連結長者與社區關懷者。",
  manifest: "/manifest.webmanifest",
  applicationName: "Map 社區安心守望",
  appleWebApp: { capable: true, title: "Map 守望", statusBarStyle: "default" },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="zh-Hant">
      <body><PwaRegistration />{children}</body>
    </html>
  );
}

