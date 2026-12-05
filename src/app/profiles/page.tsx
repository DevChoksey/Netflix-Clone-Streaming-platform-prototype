import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { signOutAction } from "@/app/(auth)/actions";
import { ProfileManager } from "@/components/profiles/ProfileManager";
import {
  MAX_PROFILES_PER_ACCOUNT,
  getUserProfilesState,
} from "@/lib/profiles";

async function ProfilesGate() {
  const { user, profiles, activeProfile } = await getUserProfilesState();

  if (!user) {
    redirect("/login?next=/profiles");
  }

  return (
    <ProfileManager
      profiles={profiles}
      activeProfileId={activeProfile?.id ?? null}
      maxProfiles={MAX_PROFILES_PER_ACCOUNT}
    />
  );
}

export default function ProfilesPage() {
  return (
    <main className="flex min-h-screen flex-col bg-[#141414]">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <Link
          href="/"
          className="text-2xl font-black tracking-tighter text-[#e50914] sm:text-3xl"
        >
          NETFLIX
        </Link>

        <form action={signOutAction}>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-neutral-200 transition hover:border-white/30 hover:bg-white/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </form>
      </header>

      <div className="flex flex-1 items-center justify-center px-6 pb-20 pt-6">
        <Suspense
          fallback={
            <div className="flex flex-col items-center gap-8">
              <div className="h-10 w-64 animate-pulse rounded bg-white/10" />
              <div className="flex flex-wrap justify-center gap-6">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="h-36 w-36 animate-pulse rounded-lg bg-white/10"
                  />
                ))}
              </div>
            </div>
          }
        >
          <ProfilesGate />
        </Suspense>
      </div>
    </main>
  );
}
