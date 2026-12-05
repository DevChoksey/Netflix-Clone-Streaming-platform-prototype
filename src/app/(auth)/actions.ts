"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ACTIVE_PROFILE_COOKIE } from "@/lib/profiles";
import { createClient } from "@/lib/supabase/server";

export interface AuthFormState {
  error: string | null;
  success: string | null;
}

function getSafeNextPath(raw: FormDataEntryValue | null): string {
  const value = typeof raw === "string" ? raw.trim() : "";
  if (value.startsWith("/") && !value.startsWith("//")) {
    return value;
  }
  return "/profiles";
}

async function resolveOrigin(): Promise<string> {
  const headerList = await headers();
  const origin = headerList.get("origin");
  if (origin) return origin;

  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? "http";
  if (host) return `${proto}://${host}`;

  return "http://localhost:3000";
}

export async function signInAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextPath = getSafeNextPath(formData.get("next"));

  if (!email || !password) {
    return {
      error: "Please enter both your email address and password.",
      success: null,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return {
      error: error.message,
      success: null,
    };
  }

  revalidatePath("/", "layout");
  redirect(nextPath);
}

export async function signUpAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!fullName || fullName.length < 2) {
    return {
      error: "Please enter your name (at least 2 characters).",
      success: null,
    };
  }

  if (!email || !email.includes("@")) {
    return {
      error: "Please enter a valid email address.",
      success: null,
    };
  }

  if (password.length < 6) {
    return {
      error: "Password must be at least 6 characters long.",
      success: null,
    };
  }

  const origin = await resolveOrigin();
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName.slice(0, 32),
      },
      emailRedirectTo: `${origin}/auth/callback?next=/profiles`,
    },
  });

  if (error) {
    return {
      error: error.message,
      success: null,
    };
  }

  // Supabase returns an empty identities array if email already exists (when confirmation is on)
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    return {
      error: "An account with this email already exists. Try signing in instead.",
      success: null,
    };
  }

  if (data.session) {
    revalidatePath("/", "layout");
    redirect("/profiles");
  }

  return {
    error: null,
    success:
      "Account created! Check your inbox for the verification link, then sign in to pick your profile.",
  };
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();

  const cookieStore = await cookies();
  cookieStore.delete(ACTIVE_PROFILE_COOKIE);

  revalidatePath("/", "layout");
  redirect("/login");
}
