import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  AiBrain01Icon,
  ChartHistogramIcon,
  Clock01Icon,
  PencilEdit02Icon,
  PlayCircleIcon,
} from "@hugeicons/core-free-icons";

import { AuthErrorNotice, LoginButton } from "@/components/auth/login-button";
import { cn } from "@/lib/utils";

const CTA_CLASS =
  "h-auto w-full rounded-full px-8 py-4 text-base font-semibold sm:w-auto sm:text-lg";

const FEATURES: Array<{
  icon: IconSvgElement;
  title: string;
  description: string;
}> = [
  {
    icon: AiBrain01Icon,
    title: "大会までの予定をAIが提案",
    description:
      "目標レース・目標タイム・大会日から、大会当日までの練習予定を提案します。内容を確認してから保存できます。",
  },
  {
    icon: Clock01Icon,
    title: "走れる曜日と時間に合わせる",
    description:
      "曜日ごとに使える練習時間を登録。休養日も計画に含め、無理のない予定を組みます。",
  },
  {
    icon: PencilEdit02Icon,
    title: "実績と振り返りを記録",
    description:
      "走った距離・時間・感じたことをカレンダーから記録。予定はGoogleカレンダーにも追加できます。",
  },
  {
    icon: ChartHistogramIcon,
    title: "統計で成長を確認",
    description:
      "走行距離・走行時間・実施回数を、日別・週別・月別のグラフで振り返れます。",
  },
];

const STEPS = [
  {
    number: "01",
    title: "目標を登録",
    description:
      "Googleでログインし、年齢・体重・ベストタイム・目標レース・目標タイム・大会日を登録します。",
  },
  {
    number: "02",
    title: "予定を提案・保存",
    description:
      "曜日ごとの練習時間を設定し、大会までの予定を提案。内容を確認して、納得したら保存します。",
  },
  {
    number: "03",
    title: "走って記録",
    description:
      "練習後に距離・時間・振り返りを記録。統計で積み重ねを確かめながら、大会当日へ向かいます。",
  },
];

const FACTS = [
  { value: "3", label: "目標レース（5km・ハーフ・フル）" },
  { value: "7", label: "曜日ごとに練習時間を設定" },
  { value: "9", label: "トレーニングの区分" },
  { value: "3", label: "統計の集計単位（日・週・月）" },
];

const MOCK_WEEK = [
  { day: "月", label: "8k", tone: "primary" },
  { day: "火", label: "5k", tone: "muted" },
  { day: "水", label: "10k", tone: "cta" },
  { day: "木", label: "8k", tone: "primary" },
  { day: "金", label: "5k", tone: "muted" },
  { day: "土", label: "LSD", tone: "cta" },
  { day: "日", label: "休", tone: "muted" },
] as const;

function SectionHeading({ title }: { title: string }) {
  return (
    <h2 className="mb-12 text-center text-3xl font-bold text-ink sm:mb-16 sm:text-4xl">
      {title}
    </h2>
  );
}

function AppMockup() {
  return (
    <div
      role="img"
      aria-label="アプリ画面のイメージ。今週の練習量と曜日ごとのメニュー、今日のメニューが表示されています。"
      className="relative mx-auto max-w-sm"
    >
      <div className="animate-float rounded-[3rem] bg-white p-3 shadow-2xl shadow-primary/20">
        <div className="overflow-hidden rounded-[2.5rem] bg-background">
          <div className="flex items-center justify-between bg-primary-dark px-6 py-4">
            <span className="font-semibold text-white">RunAI</span>
            <span className="size-6 rounded-full bg-white/20" />
          </div>
          <div className="space-y-4 p-6">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">今週の練習</p>
              <p className="dashboard-number text-3xl font-bold text-ink">
                42.5 km
              </p>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {MOCK_WEEK.map((item) => (
                <div key={item.day} className="space-y-1">
                  <span className="text-muted-foreground">{item.day}</span>
                  <div
                    className={cn(
                      "rounded-lg py-2 font-medium",
                      item.tone === "cta" && "bg-cta text-white",
                      item.tone === "primary" && "bg-primary-dark text-white",
                      item.tone === "muted" && "bg-muted text-muted-foreground",
                    )}
                  >
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
              <div>
                <p className="text-sm text-muted-foreground">今日のメニュー</p>
                <p className="font-semibold text-ink">テンポ走 10km</p>
              </div>
              <span className="flex size-12 items-center justify-center rounded-full bg-cta text-white">
                <HugeiconsIcon
                  icon={PlayCircleIcon}
                  className="size-6"
                  aria-hidden="true"
                />
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="animate-pulse-glow absolute -right-4 -top-4 rounded-2xl bg-white px-4 py-2 shadow-lg">
        <p className="text-sm font-semibold text-ink-soft">AIが提案</p>
      </div>
      <div className="absolute -bottom-4 -left-4 rounded-2xl bg-white px-4 py-3 shadow-lg">
        <p className="text-xs text-muted-foreground">目標レースまで</p>
        <p className="text-xl font-bold text-ink">68日</p>
      </div>
    </div>
  );
}

function HeroSection() {
  return (
    <section className="bg-gradient-hero relative overflow-hidden">
      <div className="absolute right-10 top-20 size-72 rounded-full bg-primary opacity-10 blur-3xl" />
      <div className="absolute bottom-20 left-10 size-96 rounded-full bg-secondary opacity-10 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        <div className="space-y-8">
          <AuthErrorNotice />
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 shadow-sm">
            <span className="size-2 animate-pulse rounded-full bg-success [animation-iteration-count:2] motion-reduce:animate-none" />
            <span className="text-sm font-medium text-muted-foreground">
              AIが大会までの練習予定を提案
            </span>
          </p>

          <h1 className="text-4xl font-bold leading-tight text-ink sm:text-5xl lg:text-6xl">
            あなた専用の
            <br />
            <span className="text-gradient">練習メニュー</span>を
            <br />
            AIがつくる
          </h1>

          <p className="max-w-lg text-lg leading-relaxed text-muted-foreground sm:text-xl">
            年齢・体重・ベストタイム・目標タイム・大会日と、走れる曜日の時間を登録するだけ。大会当日までの練習予定をAIが提案します。
          </p>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <LoginButton
              label="Googleでログインして始める"
              className={CTA_CLASS}
            />
            <a
              href="#features"
              className="rounded-full border-2 border-primary px-8 py-[calc(1rem-2px)] text-center text-base font-semibold text-ink-soft transition-colors hover:bg-primary-dark hover:text-white sm:text-lg"
            >
              詳しく見る
            </a>
          </div>
        </div>

        <div className="relative lg:pl-12">
          <AppMockup />
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-4 bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading title="RunAIでできること" />
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <li key={feature.title} className="rounded-2xl bg-background p-6">
              <span className="mb-4 flex size-14 items-center justify-center rounded-xl bg-gradient-to-br from-primary-dark to-primary text-white">
                <HugeiconsIcon
                  icon={feature.icon}
                  className="size-7"
                  aria-hidden="true"
                />
              </span>
              <h3 className="mb-2 text-xl font-semibold text-ink">
                {feature.title}
              </h3>
              <p className="leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  return (
    <section className="bg-background py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading title="3ステップで練習開始" />
        <ol className="grid gap-8 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.number} className="relative">
              {index < STEPS.length - 1 && (
                <div className="absolute left-full top-16 z-0 hidden h-0.5 w-full -translate-x-1/2 bg-gradient-to-r from-primary to-transparent md:block" />
              )}
              <div className="relative z-10 h-full rounded-2xl bg-white p-8 shadow-sm">
                <p className="dashboard-number mb-4 text-6xl font-bold text-primary/30">
                  {step.number}
                </p>
                <h3 className="mb-3 text-xl font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function FactsSection() {
  return (
    <section className="bg-gradient-to-r from-primary-dark to-ink-soft py-16">
      <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 sm:px-6 md:grid-cols-4">
        {FACTS.map((fact) => (
          <div
            key={fact.label}
            className="flex flex-col-reverse items-center text-center"
          >
            <dt className="text-sm text-white/85 sm:text-base">{fact.label}</dt>
            <dd className="dashboard-number mb-2 text-4xl font-bold text-white sm:text-5xl">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function CTASection() {
  return (
    <section className="bg-background py-20 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <h2 className="mb-10 text-3xl font-bold text-ink sm:text-4xl lg:text-5xl">
          今日から、あなたの
          <br />
          <span className="text-gradient">ベストラン</span>
          を始めよう
        </h2>
        <div className="flex justify-center">
          <LoginButton
            label="Googleでログインして始める"
            className={CTA_CLASS}
          />
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Googleアカウントでログインできます
        </p>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-ink py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-2xl font-bold text-white" translate="no">
          RunAI
        </p>
        <p className="mt-1 text-sm text-white/70">
          大会までの練習を、毎日の記録へ。
        </p>
        <p className="mt-8 border-t border-white/10 pt-8 text-center text-sm text-white/60">
          &copy; 2026 RunAI
        </p>
      </div>
    </footer>
  );
}

export function LandingPage() {
  return (
    <>
      <main id="main-content" className="flex-1">
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <FactsSection />
        <CTASection />
      </main>
      <Footer />
    </>
  );
}
