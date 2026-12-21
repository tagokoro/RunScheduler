import type { UpdateProfilePayload } from "../types/profile";
import type { WeeklyAvailability } from "../types/weekly-plan";

export type ProfileFieldName = Exclude<
  keyof UpdateProfilePayload,
  "weekly_availability"
>;

export type ProfileStepId = "race" | "body" | "best" | "schedule" | "confirm";

type ProfileStep = {
  id: ProfileStepId;
  label: string;
  title: string;
  description: string;
  fields: readonly ProfileFieldName[];
};

export const PROFILE_STEPS: readonly ProfileStep[] = [
  {
    id: "race",
    label: "目標レース",
    title: "目指す大会を教えてください",
    description: "練習予定は、この大会の日付と目標タイムから逆算して作ります。",
    fields: ["target_race_type", "race_date", "target_time_seconds"],
  },
  {
    id: "body",
    label: "基本情報",
    title: "あなたについて",
    description: "年齢と体重は、練習の強度を決める参考にします。",
    fields: ["age", "weight"],
  },
  {
    id: "best",
    label: "ベスト",
    title: "これまでのベストタイム",
    description: "入力は任意です。未計測の距離は空欄のまま次へ進めます。",
    fields: ["best_5k_seconds", "best_half_seconds", "best_full_seconds"],
  },
  {
    id: "schedule",
    label: "練習時間",
    title: "普段の練習スケジュール",
    description:
      "曜日ごとに確保できる時間の上限を選びます。すべて使い切る必要はありません。練習しない曜日は「休み」を選んでください。",
    fields: [],
  },
  {
    id: "confirm",
    label: "確認",
    title: "内容を確認して保存",
    description: "修正したい項目があれば、各項目の「修正」から戻れます。",
    fields: [],
  },
];

export function profileStepIndex(id: string | undefined): number {
  const index = PROFILE_STEPS.findIndex((step) => step.id === id);
  return index < 0 ? 0 : index;
}

export function firstStepWithError(
  errorFields: readonly string[],
): number | null {
  const index = PROFILE_STEPS.findIndex((step) =>
    step.fields.some((field) => errorFields.includes(field)),
  );
  return index < 0 ? null : index;
}

export function isValidWeeklyAvailability(schedule: WeeklyAvailability) {
  return Object.values(schedule).every(
    (minutes) =>
      minutes == null ||
      (Number.isInteger(minutes) && minutes >= 0 && minutes <= 1440),
  );
}

export function availabilityLabel(minutes: number | null | undefined) {
  if (minutes == null) return "未設定";
  if (minutes === 0) return "休み";
  return `${minutes}分`;
}
