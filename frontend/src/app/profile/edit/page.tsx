import { cookies } from "next/headers";
import { LoginPrompt } from "@/components/auth/login-button";
import { ProfileEditForm } from "./components/profile-edit-form";
import { getProfile } from "@/lib/api/profile";
import { getCurrentUser } from "@/lib/api/session";
import { profileStepIndex } from "@/lib/profile-steps";

type Props = {
  searchParams: Promise<{ step?: string | string[] }>;
};

export default async function Page({ searchParams }: Props) {
  const cookieHeader = (await cookies()).toString();
  if (!(await getCurrentUser(cookieHeader))) return <LoginPrompt />;
  const profile = await getProfile(cookieHeader);
  const { step } = await searchParams;
  return (
    <ProfileEditForm
      initialProfile={profile}
      initialStep={profileStepIndex(
        typeof step === "string" ? step : undefined,
      )}
    />
  );
}
