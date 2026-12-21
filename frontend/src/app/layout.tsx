import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";

import Header from "@/components/header/header";
import { ToasterProvider } from "@/components/ui/toaster";
import { getProfileSession } from "@/lib/profile-session";
import "./globals.css";
import { cn } from "@/lib/utils";

const barlow = Barlow({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const viewport: Viewport = {
  themeColor: "#f0f9ff",
};

export const metadata: Metadata = {
  title: "RunAI | マラソンの練習管理",
  description:
    "目標レースに向けた練習予定を作成し、走行実績と振り返りを記録するランニング練習管理アプリ。",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getProfileSession().catch(() => null);
  return (
    <html
      lang="ja"
      className={cn(
        "h-full antialiased",
        barlow.variable,
        barlowCondensed.variable,
      )}
    >
      <body className="min-h-screen flex flex-col">
        <ToasterProvider>
          {session && <Header registered={session.profile !== null} />}
          {children}
        </ToasterProvider>
      </body>
    </html>
  );
}
