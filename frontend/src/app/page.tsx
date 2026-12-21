import { cookies } from "next/headers";
import { LandingPage } from "@/components/landing/landing-page";
import { getCurrentUser } from "@/lib/api/session";
import { getProfile } from "@/lib/api/profile";
import { listTrainingRecords } from "@/lib/api/training-records";
import { WEEKDAYS } from "@/types/training-records";
import { HomeClient } from "./home-client";

export default async function Home() {
  const cookieHeader = (await cookies()).toString();
  const user = await getCurrentUser(cookieHeader);
  if (!user) return <LandingPage />;
  const [profile, records] = await Promise.all([
    getProfile(cookieHeader),
    listTrainingRecords(cookieHeader),
  ]);
  return (
    <HomeClient
      initialRecords={records ?? []}
      hasProfile={profile !== null}
      raceDate={profile?.race_date ?? null}
      scheduleConfigured={WEEKDAYS.every(
        (day) => profile?.weekly_availability?.[day.id] != null,
      )}
    />
  );
}
