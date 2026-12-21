import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getProfile } from "@/lib/api/profile";
import { getCurrentUser } from "@/lib/api/session";

export const getProfileSession = cache(async () => {
  const cookieHeader = (await cookies()).toString();
  if (!(await getCurrentUser(cookieHeader))) return null;
  return { cookieHeader, profile: await getProfile(cookieHeader) };
});

export async function getRegisteredSession() {
  const session = await getProfileSession();
  if (!session) return null;
  const { cookieHeader, profile } = session;
  if (!profile) redirect("/profile/edit");
  return { cookieHeader, profile };
}
