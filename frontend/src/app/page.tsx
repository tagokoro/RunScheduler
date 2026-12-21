import { LandingPage } from "@/components/landing/landing-page";
import { getRegisteredSession } from "@/lib/profile-session";
import { listTrainingRecords } from "@/lib/api/training-records";
import { WEEKDAYS } from "@/types/training-records";
import { HomeClient } from "./home-client";

export default async function Home() {
  const session = await getRegisteredSession();
  if (!session) return <LandingPage />;
  const { cookieHeader, profile } = session;
  const records = await listTrainingRecords(cookieHeader);
  return (
    <HomeClient
      initialRecords={records ?? []}
      raceDate={profile.race_date ?? null}
      scheduleConfigured={WEEKDAYS.every(
        (day) => profile.weekly_availability?.[day.id] != null,
      )}
    />
  );
}
