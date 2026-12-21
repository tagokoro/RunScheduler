import { isCalendarDate } from "@/lib/date";
import { LoginPrompt } from "@/components/auth/login-button";
import { ScheduleClient } from "./schedule-client";
import { listTrainingRecords } from "@/lib/api/training-records";
import { getRegisteredSession } from "@/lib/profile-session";

export default async function SchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string | string[] }>;
}) {
  const { date } = await searchParams;
  const initialDate =
    typeof date === "string" && isCalendarDate(date) ? date : undefined;
  const session = await getRegisteredSession();
  if (!session) return <LoginPrompt />;
  const { cookieHeader } = session;
  const records = await listTrainingRecords(cookieHeader);
  return (
    <ScheduleClient
      initialTrainingRecords={records ?? []}
      initialDate={initialDate}
    />
  );
}
