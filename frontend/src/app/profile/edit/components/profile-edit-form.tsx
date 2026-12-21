"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { WeeklyScheduleFields } from "@/components/weekly-schedule-fields";
import type { WeeklyAvailability } from "@/types/weekly-plan";
import { WEEKDAYS } from "@/types/training-records";
import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  type FieldErrors,
  type UseFormRegisterReturn,
  useForm,
  useWatch,
} from "react-hook-form";

import {
  durationInput,
  durationSeconds,
  formatDuration,
  RACE_LABELS,
} from "@/lib/profile-time";
import {
  availabilityLabel,
  firstStepWithError,
  isValidWeeklyAvailability,
  PROFILE_STEPS,
  profileStepIndex,
} from "@/lib/profile-steps";
import { trainingToday } from "@/lib/date";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { useToast } from "@/components/ui/toaster";
import { updateProfile } from "@/lib/api/profile";
import type {
  Profile,
  TargetRaceType,
  UpdateProfilePayload,
} from "@/types/profile";

type ProfileFormValues = UpdateProfilePayload & {
  target_race_type: TargetRaceType;
};

const defaultValues: ProfileFormValues = {
  age: "",
  weight: "",
  best_5k_seconds: "",
  best_half_seconds: "",
  best_full_seconds: "",
  target_race_type: "full",
  target_time_seconds: "",
  race_date: "",
};

const RACE_OPTIONS: {
  value: TargetRaceType;
  label: string;
  distance: string;
  placeholder: string;
}[] = [
  { value: "5k", label: "5K", distance: "5km", placeholder: "0:25:00" },
  {
    value: "half",
    label: "ハーフ",
    distance: "21.0975km",
    placeholder: "2:00:00",
  },
  {
    value: "full",
    label: "フル",
    distance: "42.195km",
    placeholder: "4:30:00",
  },
];

const LAST_STEP = PROFILE_STEPS.length - 1;
const SCHEDULE_STEP = profileStepIndex("schedule");
const SCHEDULE_ERROR = "練習時間は0〜1440分の整数で指定してください。";
// 「次へ」の連打が、同じ位置に現れる保存ボタンを押してしまうのを防ぐ
const SUBMIT_GUARD_MS = 500;

const bestTimeRules = {
  validate: (value: string) =>
    value === "" ||
    (durationSeconds(value) ?? 0) > 0 ||
    "0:25:00の形式で、0より大きいタイムを入力してください。",
};

type Props = {
  initialProfile: Profile | null;
  initialStep: number;
};
export function ProfileEditForm({ initialProfile, initialStep }: Props) {
  const [schedule, setSchedule] = useState<WeeklyAvailability>(
    initialProfile?.weekly_availability ?? {},
  );
  const [scheduleDirty, setScheduleDirty] = useState(false);
  const [step, setStep] = useState(initialStep);
  // 新規登録では到達済みのステップまで、編集では全ステップへ移動できる
  const [reachedStep, setReachedStep] = useState(
    initialProfile ? LAST_STEP : initialStep,
  );
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);
  const stepEnteredAt = useRef(0);
  const router = useRouter();
  const unsetDays = WEEKDAYS.filter((day) => schedule[day.id] == null);
  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    trigger,
    control,
    getValues,
    setError,
    clearErrors,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ProfileFormValues>({
    defaultValues,
  });
  const raceType = useWatch({ control, name: "target_race_type" });
  const currentStep = PROFILE_STEPS[step];
  const hasUnsavedChanges = (isDirty || scheduleDirty) && !isSubmitting;

  // Warn on reload/close while edits are unsaved.
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasUnsavedChanges]);

  useEffect(() => {
    reset({
      age: initialProfile?.age?.toString() ?? "",
      weight: initialProfile?.weight?.toString() ?? "",
      best_5k_seconds: durationInput(initialProfile?.best_5k_seconds),
      best_half_seconds: durationInput(initialProfile?.best_half_seconds),
      best_full_seconds: durationInput(initialProfile?.best_full_seconds),
      target_race_type: initialProfile?.target_race_type ?? "full",
      target_time_seconds: durationInput(initialProfile?.target_time_seconds),
      race_date: initialProfile?.race_date ?? "",
    });
  }, [initialProfile, reset]);

  useEffect(() => {
    stepEnteredAt.current = Date.now();
    if (!focusHeading.current) return;
    focusHeading.current = false;
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [step]);

  const goTo = (index: number) => {
    clearErrors("root");
    focusHeading.current = true;
    setStep(index);
    setReachedStep((current) => Math.max(current, index));
  };

  const goNext = async () => {
    if (
      currentStep.fields.length > 0 &&
      !(await trigger([...currentStep.fields], { shouldFocus: true }))
    )
      return;
    if (step === SCHEDULE_STEP && !isValidWeeklyAvailability(schedule)) {
      setError("root", { message: SCHEDULE_ERROR });
      return;
    }
    goTo(step + 1);
  };

  const save = async (values: ProfileFormValues) => {
    if (!isValidWeeklyAvailability(schedule)) {
      goTo(SCHEDULE_STEP);
      setError("root", { message: SCHEDULE_ERROR });
      return;
    }
    const payload = { ...values, weekly_availability: schedule };
    for (const key of [
      "best_5k_seconds",
      "best_half_seconds",
      "best_full_seconds",
      "target_time_seconds",
    ] as const) {
      payload[key] =
        values[key] === "" ? "" : String(durationSeconds(values[key]));
    }
    const result = await updateProfile(payload);

    if (!result.error) {
      showToast("プロフィールを保存しました。", "success");
      router.push(initialProfile ? "/profile" : "/");
      router.refresh();
      return;
    }

    setError("root", { message: result.error });
  };

  const showFirstInvalidStep = (invalid: FieldErrors<ProfileFormValues>) => {
    const index = firstStepWithError(Object.keys(invalid));
    if (index !== null) goTo(index);
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step < LAST_STEP) {
      void goNext();
      return;
    }
    if (Date.now() - stepEnteredAt.current < SUBMIT_GUARD_MS) return;
    void handleSubmit(save, showFirstInvalidStep)(event);
  };

  const values = step === LAST_STEP ? getValues() : null;

  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-8"
    >
      <div className="mb-6 space-y-1">
        <p className="text-sm text-ink-soft">
          {initialProfile
            ? "目標・プロフィールの編集"
            : "目標・プロフィールの登録"}
        </p>
        <StepIndicator
          step={step}
          reachedStep={reachedStep}
          disabled={isSubmitting}
          onSelect={goTo}
        />
      </div>
      <form
        onSubmit={handleFormSubmit}
        className="rounded-2xl border border-border bg-white p-5 sm:p-7"
        noValidate
      >
        <div className="mb-6 space-y-2">
          <p className="text-xs font-semibold tracking-wider text-ink-soft">
            STEP {step + 1} / {PROFILE_STEPS.length}
          </p>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl font-semibold outline-none"
          >
            {currentStep.title}
          </h1>
          <p className="text-sm text-ink-soft">{currentStep.description}</p>
        </div>

        <fieldset disabled={isSubmitting} className="space-y-6">
          <div hidden={currentStep.id !== "race"} className="space-y-6">
            <fieldset className="space-y-2">
              <legend className="mb-2 block text-sm font-medium">
                目標レース
              </legend>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {RACE_OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className="flex min-h-16 cursor-pointer flex-col items-center justify-center rounded-xl border border-border px-2 py-3 text-center transition-colors motion-reduce:transition-none hover:bg-surface-subtle has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
                  >
                    <input
                      type="radio"
                      value={option.value}
                      {...register("target_race_type", {
                        required: "目標レースを選択してください。",
                      })}
                      className="sr-only"
                    />
                    <span className="font-semibold">{option.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {option.distance}
                    </span>
                  </label>
                ))}
              </div>
              {errors.target_race_type?.message ? (
                <p role="alert" className="text-sm text-destructive">
                  {errors.target_race_type.message}
                </p>
              ) : null}
            </fieldset>

            <FormField
              label="レース日"
              type="date"
              registration={register("race_date", {
                required: "レース日を入力してください。",
                validate: (value) =>
                  value >= trainingToday() ||
                  "今日以降の日付を指定してください。",
              })}
              error={errors.race_date?.message}
            />

            <FormField
              label="目標タイム（時:分:秒）"
              type="text"
              placeholder={`例: ${
                RACE_OPTIONS.find((option) => option.value === raceType)
                  ?.placeholder ?? "4:30:00"
              }`}
              registration={register("target_time_seconds", {
                required: "目標タイムを入力してください。",
                validate: (value) =>
                  (durationSeconds(value) ?? 0) > 0 ||
                  "4:30:00の形式で、0より大きいタイムを入力してください。",
              })}
              error={errors.target_time_seconds?.message}
            />
          </div>

          <div hidden={currentStep.id !== "body"} className="space-y-6">
            <FormField
              label="年齢"
              type="number"
              inputMode="numeric"
              placeholder="例: 30"
              registration={register("age", {
                required: "年齢を入力してください。",
                max: {
                  value: 120,
                  message: "120以下の年齢を入力してください。",
                },
                validate: (value) =>
                  Number.isInteger(Number(value)) || "整数で入力してください。",
                min: {
                  value: 0,
                  message: "0以上の数値を入力してください。",
                },
              })}
              error={errors.age?.message}
            />

            <FormField
              label="体重(kg)"
              type="number"
              inputMode="decimal"
              step="0.1"
              placeholder="例: 60.0"
              registration={register("weight", {
                required: "体重を入力してください。",
                max: {
                  value: 999.9,
                  message: "1000kg未満で入力してください。",
                },
                min: {
                  value: 0.1,
                  message: "0より大きい数値を入力してください。",
                },
              })}
              error={errors.weight?.message}
            />
          </div>

          <div hidden={currentStep.id !== "best"} className="space-y-6">
            <FormField
              label="5km ベスト（時:分:秒）"
              type="text"
              placeholder="例: 0:25:00"
              registration={register("best_5k_seconds", bestTimeRules)}
              error={errors.best_5k_seconds?.message}
            />

            <FormField
              label="ハーフ ベスト（時:分:秒）"
              type="text"
              placeholder="例: 2:00:00"
              registration={register("best_half_seconds", bestTimeRules)}
              error={errors.best_half_seconds?.message}
            />

            <FormField
              label="フル ベスト（時:分:秒）"
              type="text"
              placeholder="例: 4:00:00"
              registration={register("best_full_seconds", bestTimeRules)}
              error={errors.best_full_seconds?.message}
            />
          </div>

          <div hidden={currentStep.id !== "schedule"} className="space-y-4">
            <WeeklyScheduleFields
              value={schedule}
              onChange={(next) => {
                setSchedule(next);
                setScheduleDirty(true);
              }}
            />
            <UnsetDaysNotice labels={unsetDays.map((day) => day.label)} />
          </div>

          {values && (
            <div className="space-y-4">
              <SummarySection
                title="目標レース"
                onEdit={() => goTo(profileStepIndex("race"))}
                items={[
                  ["種目", RACE_LABELS[values.target_race_type]],
                  ["レース日", values.race_date || "未入力"],
                  [
                    "目標タイム",
                    values.target_time_seconds
                      ? summaryDuration(values.target_time_seconds)
                      : "未入力",
                  ],
                ]}
              />
              <SummarySection
                title="基本情報"
                onEdit={() => goTo(profileStepIndex("body"))}
                items={[
                  ["年齢", values.age ? `${values.age}歳` : "未入力"],
                  ["体重", values.weight ? `${values.weight}kg` : "未入力"],
                ]}
              />
              <SummarySection
                title="ベストタイム"
                onEdit={() => goTo(profileStepIndex("best"))}
                items={[
                  ["5km", summaryDuration(values.best_5k_seconds)],
                  ["ハーフ", summaryDuration(values.best_half_seconds)],
                  ["フル", summaryDuration(values.best_full_seconds)],
                ]}
              />
              <SummarySection
                title="練習時間"
                onEdit={() => goTo(SCHEDULE_STEP)}
                items={WEEKDAYS.map((day) => [
                  day.label,
                  availabilityLabel(schedule[day.id]),
                ])}
              />
              <UnsetDaysNotice labels={unsetDays.map((day) => day.label)} />
              <p className="text-sm text-ink-soft">
                練習予定は、保存後にホームの「大会までの予定を提案」から作成し、内容を確認して保存します。
              </p>
            </div>
          )}
        </fieldset>

        {errors.root?.message && (
          <p role="alert" className="mt-6 text-destructive">
            {errors.root.message}
          </p>
        )}

        <div className="mt-8 flex items-center justify-between gap-4 border-t border-border pt-5">
          {step === 0 ? (
            <Link
              href={initialProfile ? "/profile" : "/"}
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              キャンセル
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => goTo(step - 1)}
              disabled={isSubmitting}
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              戻る
            </button>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className={buttonVariants({ size: "lg" })}
          >
            {step < LAST_STEP
              ? currentStep.id === "best"
                ? "次へ（空欄でもOK）"
                : "次へ"
              : isSubmitting
                ? "保存中…"
                : "この内容で保存"}
          </button>
        </div>
      </form>
    </main>
  );
}

function summaryDuration(value: string) {
  return value === "" ? "未登録" : formatDuration(durationSeconds(value));
}

type StepIndicatorProps = {
  step: number;
  reachedStep: number;
  disabled: boolean;
  onSelect: (index: number) => void;
};

function StepIndicator({
  step,
  reachedStep,
  disabled,
  onSelect,
}: StepIndicatorProps) {
  return (
    <nav aria-label="入力ステップ">
      <ol className="grid grid-cols-5 gap-1.5 pt-2 sm:gap-2">
        {PROFILE_STEPS.map((item, index) => {
          const current = index === step;
          const reachable = index <= reachedStep;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onSelect(index)}
                disabled={disabled || current || !reachable}
                aria-current={current ? "step" : undefined}
                aria-label={`STEP ${index + 1} ${item.label}`}
                className="group flex w-full flex-col gap-1.5 text-left disabled:cursor-default"
              >
                <span
                  className={cn(
                    "h-1.5 w-full rounded-full transition-colors motion-reduce:transition-none",
                    current || index < step
                      ? "bg-primary"
                      : reachable
                        ? "bg-primary/30 group-hover:bg-primary/50"
                        : "bg-muted",
                  )}
                />
                <span
                  className={cn(
                    "hidden text-xs sm:block",
                    current
                      ? "font-semibold text-foreground"
                      : reachable
                        ? "text-ink-soft group-hover:text-foreground"
                        : "text-muted-foreground",
                  )}
                >
                  {item.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function UnsetDaysNotice({ labels }: { labels: string[] }) {
  if (labels.length === 0) return null;
  return (
    <p role="status" className="rounded-lg bg-primary/5 p-4 text-sm">
      未設定: {labels.join("・")}。
      予定を提案するには7曜日すべての設定が必要です。未設定のままでもプロフィールは保存できます。
    </p>
  );
}

type SummarySectionProps = {
  title: string;
  items: [string, string][];
  onEdit: () => void;
};

function SummarySection({ title, items, onEdit }: SummarySectionProps) {
  return (
    <section className="rounded-xl border border-border p-4">
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="font-semibold">{title}</h2>
        <button
          type="button"
          onClick={onEdit}
          aria-label={`${title}を修正`}
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          修正
        </button>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm">
        {items.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

type FormFieldProps = {
  label: string;
  type: "number" | "date" | "text";
  inputMode?: "numeric" | "decimal";
  error?: string;
  placeholder?: string;
  step?: string;
  registration: UseFormRegisterReturn;
};

function FormField({
  label,
  type,
  inputMode,
  error,
  placeholder,
  step,
  registration,
}: FormFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={registration.name} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={registration.name}
        type={type}
        inputMode={inputMode}
        step={step}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        {...registration}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${registration.name}-error` : undefined}
        className="min-h-11 w-full rounded-xl border border-border bg-white px-3 py-2"
      />
      {error ? (
        <p
          id={`${registration.name}-error`}
          role="alert"
          className="text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
