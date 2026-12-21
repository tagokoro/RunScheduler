"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { logout } from "@/lib/api/session";

const brandClass =
  "flex items-center gap-2.5 text-2xl font-semibold tracking-tight text-ink";
const brand = (
  <>
    <Image src="/icon.png" alt="" width={32} height={32} priority />
    <span translate="no">RunAI</span>
  </>
);

export default function Header({ registered }: { registered: boolean }) {
  const pathname = usePathname();
  const navClass = (href: string) =>
    cn(
      "inline-flex min-h-10 items-center rounded-lg px-2 text-sm font-medium transition-colors sm:px-3 hover:bg-muted",
      (href === "/" ? pathname === href : pathname.startsWith(href))
        ? "bg-ink text-white hover:bg-ink-soft"
        : "text-ink-soft",
    );
  const [error, setError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  return (
    <header className="relative w-full border-b border-border bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink focus:shadow-md"
      >
        本文へスキップ
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        {registered ? (
          <Link href="/" className={brandClass}>
            {brand}
          </Link>
        ) : (
          <div className={brandClass}>{brand}</div>
        )}
        <nav
          aria-label="メインナビゲーション"
          className="flex w-full flex-wrap items-center gap-1 text-sm sm:w-auto"
        >
          {registered && (
            <>
              <Link
                href="/"
                aria-current={pathname === "/" ? "page" : undefined}
                className={navClass("/")}
              >
                ホーム
              </Link>
              <Link
                href="/schedule"
                aria-current={pathname === "/schedule" ? "page" : undefined}
                className={navClass("/schedule")}
              >
                予定・記録
              </Link>
              <Link
                href="/statistics"
                aria-current={
                  pathname.startsWith("/statistics") ? "page" : undefined
                }
                className={navClass("/statistics")}
              >
                統計
              </Link>
              <Link
                href="/profile"
                aria-label="目標・プロフィール"
                aria-current={
                  pathname.startsWith("/profile") ? "page" : undefined
                }
                className={navClass("/profile")}
              >
                <span className="sm:hidden">目標設定</span>
                <span className="hidden sm:inline">目標・プロフィール</span>
              </Link>
            </>
          )}
          <button
            type="button"
            disabled={loggingOut}
            className="absolute right-4 top-3 min-h-10 cursor-pointer rounded-lg px-3 text-xs sm:static text-muted-foreground hover:bg-muted hover:text-ink disabled:opacity-60"
            onClick={async () => {
              setLoggingOut(true);
              try {
                if (await logout()) {
                  window.location.replace("/");
                  return;
                }
                setError(
                  "ログアウトできませんでした。もう一度お試しください。",
                );
              } catch {
                setError(
                  "ログアウトできませんでした。通信状況を確認してください。",
                );
              }
              setLoggingOut(false);
            }}
          >
            {loggingOut ? "ログアウト中…" : "ログアウト"}
          </button>
        </nav>
      </div>
      {error && (
        <p
          role="alert"
          className="bg-destructive/10 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}
    </header>
  );
}
