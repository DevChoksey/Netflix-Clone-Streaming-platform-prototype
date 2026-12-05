"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { normalizeMaturityForKids } from "@/lib/maturity";
import { PROFILE_AVATARS } from "@/lib/profile-avatars";
import {
  ACTIVE_PROFILE_COOKIE,
  MAX_PROFILES_PER_ACCOUNT,
} from "@/lib/profiles";
import { createClient } from "@/lib/supabase/server";

export interface ProfileActionState {
  error: string | null;
  success: boolean;
}

const VALID_AVATAR_IDS = new Set(PROFILE_AVATARS.map((item) => item.id));

function sanitizeAvatarId(raw: FormDataEntryValue | null): string {
  const value = typeof raw === "string" ? raw.trim() : "";
  return VALID_AVATAR_IDS.has(value) ? value : "crimson";
}

function sanitizeProfileName(raw: FormDataEntryValue | null): string {
  return typeof raw === "string" ? raw.trim().slice(0, 32) : "";
}

export async function selectProfileAction(profileId: number): Promise<void> {
  if (!Number.isInteger(profileId) || profileId <= 0) {
    redirect("/profiles");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: ownedProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", profileId)
    .eq("user_id", user.id)
    .single();

  if (!ownedProfile) {
    redirect("/profiles");
  }

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_PROFILE_COOKIE, String(ownedProfile.id), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  revalidatePath("/browse");
  redirect("/browse");
}

export async function createProfileAction(
  _prevState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const name = sanitizeProfileName(formData.get("name"));
  const avatarId = sanitizeAvatarId(formData.get("avatarId"));
  const isKids = formData.get("isKids") === "on";
  const maturityRating = normalizeMaturityForKids(
    String(formData.get("maturityMaxRating") ?? "TV-MA"),
    isKids
  );

  if (name.length < 1 || name.length > 32) {
    return {
      error: "Profile name must be between 1 and 32 characters.",
      success: false,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Your session expired. Please sign in again.", success: false };
  }

  const { count } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  if ((count ?? 0) >= MAX_PROFILES_PER_ACCOUNT) {
    return {
      error: `You can have up to ${MAX_PROFILES_PER_ACCOUNT} profiles per account.`,
      success: false,
    };
  }

  const { error } = await supabase.from("profiles").insert({
    user_id: user.id,
    name,
    avatar_id: avatarId,
    is_kids: isKids,
    maturity_max_rating: maturityRating,
  });

  if (error) {
    if (error.code === "23505") {
      return {
        error: "A profile with that name already exists on your account.",
        success: false,
      };
    }
    return { error: error.message, success: false };
  }

  revalidatePath("/profiles");
  return { error: null, success: true };
}

export async function updateProfileAction(
  _prevState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const profileId = Number(formData.get("profileId"));
  const name = sanitizeProfileName(formData.get("name"));
  const avatarId = sanitizeAvatarId(formData.get("avatarId"));
  const isKids = formData.get("isKids") === "on";
  const maturityRating = normalizeMaturityForKids(
    String(formData.get("maturityMaxRating") ?? "TV-MA"),
    isKids
  );

  if (!Number.isInteger(profileId) || profileId <= 0) {
    return { error: "Invalid profile selected.", success: false };
  }

  if (name.length < 1 || name.length > 32) {
    return {
      error: "Profile name must be between 1 and 32 characters.",
      success: false,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Your session expired. Please sign in again.", success: false };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      name,
      avatar_id: avatarId,
      is_kids: isKids,
      maturity_max_rating: maturityRating,
    })
    .eq("id", profileId)
    .eq("user_id", user.id);

  if (error) {
    if (error.code === "23505") {
      return {
        error: "Another profile on your account already uses that name.",
        success: false,
      };
    }
    return { error: error.message, success: false };
  }

  revalidatePath("/profiles");
  revalidatePath("/browse");
  return { error: null, success: true };
}

export async function deleteProfileAction(
  profileId: number
): Promise<ProfileActionState> {
  if (!Number.isInteger(profileId) || profileId <= 0) {
    return { error: "Invalid profile ID.", success: false };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Your session expired. Please sign in again.", success: false };
  }

  const { count } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  if ((count ?? 0) <= 1) {
    return {
      error: "You must keep at least one profile on your account.",
      success: false,
    };
  }

  const { error } = await supabase
    .from("profiles")
    .delete()
    .eq("id", profileId)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message, success: false };
  }

  const cookieStore = await cookies();
  if (cookieStore.get(ACTIVE_PROFILE_COOKIE)?.value === String(profileId)) {
    cookieStore.delete(ACTIVE_PROFILE_COOKIE);
  }

  revalidatePath("/profiles");
  revalidatePath("/browse");
  return { error: null, success: true };
}
