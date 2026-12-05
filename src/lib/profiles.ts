import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import type { ProfileRow } from "@/types/database";

export const ACTIVE_PROFILE_COOKIE = "netflix_active_profile_id";
export const MAX_PROFILES_PER_ACCOUNT = 5;

export async function getUserProfilesState() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { user: null, profiles: [] as ProfileRow[], activeProfile: null };
  }

  let { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  // Safety bootstrap if an account has zero profiles (e.g., created outside trigger)
  if (!profiles || profiles.length === 0) {
    const fallbackName = (
      (user.user_metadata?.full_name as string | undefined)?.trim() ||
      user.email?.split("@")[0] ||
      "Member"
    ).slice(0, 32);

    const { data: created } = await supabase
      .from("profiles")
      .insert({
        user_id: user.id,
        name: fallbackName,
        avatar_id: "crimson",
        is_kids: false,
        maturity_max_rating: "TV-MA",
      })
      .select("*")
      .single();

    profiles = created ? [created] : [];
  }

  const cookieStore = await cookies();
  const rawActiveId = cookieStore.get(ACTIVE_PROFILE_COOKIE)?.value;
  const parsedId = rawActiveId ? Number(rawActiveId) : NaN;

  const activeProfile =
    Number.isInteger(parsedId) && parsedId > 0
      ? profiles.find((profile) => profile.id === parsedId) ?? null
      : null;

  return {
    user,
    profiles,
    activeProfile,
  };
}
