import { WEEKDAYS } from "@/types/training-records";
import Link from "next/link";
import { LoginPrompt } from "@/components/auth/login-button";
import { getCurrentUser } from "@/lib/api/session";
import { formatDuration, RACE_LABELS } from "@/lib/profile-time";
import { cookies } from "next/headers";
import { getProfile } from "@/lib/api/profile";
import { buttonVariants } from "@/components/ui/button";

export default async function Page() {
  const cookieHeader = (await cookies()).toString();
  if (!(await getCurrentUser(cookieHeader))) return <LoginPrompt />;
  const profile = await getProfile(cookieHeader);
  if (!profile)
    return (
      <main id="main-content" className="mx-auto max-w-3xl space-y-4 p-6 py-10">
        <h1 className="text-2xl font-semibold">練習の目標を登録しましょう</h1>
        <p>レースと目標タイムを登録すると、予定を作成できます。</p>
        <Link href="/profile/edit" className="text-ink-soft underline">
          プロフィールを登録する
        </Link>
      </main>
    );

  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8"
    >
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">プロフィール</h1>
        <Link href="/profile/edit" className={buttonVariants({ size: "sm" })}>
          編集する
        </Link>
      </div>

      <Link href="/" className="inline-block text-ink-soft underline">
        練習予定の作成・記録へ進む
      </Link>
      <dl className="grid gap-x-8 gap-y-5 rounded-2xl border border-border bg-white p-6 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-muted-foreground">年齢</dt>
          <dd>{profile.age ?? "-"}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">体重</dt>
          <dd>{profile.weight ?? "-"} kg</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">5km ベスト</dt>
          <dd>{formatDuration(profile.best_5k_seconds)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">ハーフ ベスト</dt>
          <dd>{formatDuration(profile.best_half_seconds)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">フル ベスト</dt>
          <dd>{formatDuration(profile.best_full_seconds)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">目標レース</dt>
          <dd>{RACE_LABELS[profile.target_race_type]}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">目標タイム</dt>
          <dd>{formatDuration(profile.target_time_seconds)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">レース日</dt>
          <dd>{profile.race_date}</dd>
        </div>
      </dl>
      <section className="space-y-4 rounded-2xl border border-border bg-white p-6">
        <h2 className="text-xl font-semibold">普段の練習スケジュール</h2>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {WEEKDAYS.map((day) => {
            const minutes = profile.weekly_availability?.[day.id];
            return (
              <div
                key={day.id}
                className="space-y-1 rounded-xl bg-surface-subtle p-4"
              >
                <dt className="text-xs text-muted-foreground">{day.label}</dt>
                <dd className="text-sm font-semibold text-ink">
                  {minutes == null
                    ? "未設定"
                    : minutes === 0
                      ? "休み"
                      : `${minutes}分まで`}
                </dd>
              </div>
            );
          })}
        </dl>
        {WEEKDAYS.some(
          (day) => profile.weekly_availability?.[day.id] == null,
        ) && <p>7曜日すべてを設定すると、大会までの予定を提案できます。</p>}
      </section>
    </main>
  );
}
