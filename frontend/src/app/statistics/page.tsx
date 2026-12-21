import { cookies } from "next/headers";
import { LoginPrompt } from "@/components/auth/login-button";
import { StatisticsClient } from "./statistics-client";
import { listTrainingRecordStats } from "@/lib/api/training-records";
import { getCurrentUser } from "@/lib/api/session";
import type { TrainingRecordStatsGroupBy } from "@/types/training-records";

const GROUP_BY_VALUES: readonly TrainingRecordStatsGroupBy[] = [
  "day",
  "week",
  "month",
];

const parseGroupBy = (
  value: string | string[] | undefined,
): TrainingRecordStatsGroupBy =>
  GROUP_BY_VALUES.find((groupBy) => groupBy === value) ?? "month";

export default async function StatisticsPage({
  searchParams,
}: {
  searchParams: Promise<{ group_by?: string | string[] }>;
}) {
  const cookieHeader = (await cookies()).toString();
  if (!(await getCurrentUser(cookieHeader))) return <LoginPrompt />;
  const groupBy = parseGroupBy((await searchParams).group_by);
  const result = await listTrainingRecordStats(groupBy, cookieHeader);
  if (!result.statsResponse)
    throw new Error(result.error ?? "統計を取得できませんでした。");
  return <StatisticsClient initialStatsResponse={result.statsResponse} />;
}
