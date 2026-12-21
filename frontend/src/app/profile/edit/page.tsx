import { LoginPrompt } from "@/components/auth/login-button";
import { ProfileEditForm } from "./components/profile-edit-form";
import { getProfileSession } from "@/lib/profile-session";
import { profileStepIndex } from "@/lib/profile-steps";

type Props = {
  searchParams: Promise<{ step?: string | string[] }>;
};

export default async function Page({ searchParams }: Props) {
  const session = await getProfileSession();
  if (!session) return <LoginPrompt />;
  const { profile } = session;
  const { step } = await searchParams;
  return (
    <ProfileEditForm
      initialProfile={profile}
      initialStep={profileStepIndex(
        profile && typeof step === "string" ? step : undefined,
      )}
    />
  );
}
