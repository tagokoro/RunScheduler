import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { cookies } from "next/headers";

import Header from "@/components/header/header";
import { ToasterProvider } from "@/components/ui/toaster";
import { getCurrentUser } from "@/lib/api/session";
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

// The header is for signed-in users only; the landing page has its own CTAs.
async function getHeaderUser() {
  try {
    return await getCurrentUser((await cookies()).toString());
  } catch {
    return null;
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getHeaderUser();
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
          {user && <Header />}
          {children}
        </ToasterProvider>
      </body>
    </html>
  );
}
