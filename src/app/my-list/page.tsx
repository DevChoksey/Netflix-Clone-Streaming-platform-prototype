import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { WatchlistProvider } from "@/components/browse/WatchlistContext";
import { MyListView } from "@/components/my-list/MyListView";
import { getUserProfilesState } from "@/lib/profiles";
import { getProfileWatchlist } from "@/lib/user-library";

async function MyListContent() {
  const { user, profiles, activeProfile } = await getUserProfilesState();

  if (!user) {
    redirect("/login?next=/my-list");
  }

  if (!activeProfile) {
    redirect("/profiles");
  }

  const watchlistItems = await getProfileWatchlist(user.id, activeProfile.id);

  return (
    <div className="min-h-screen bg-[#141414]">
      <Navbar
        activeProfile={activeProfile}
        profiles={profiles}
        userEmail={user.email}
        activeSection="my-list"
      />
      <main>
        <WatchlistProvider initialItems={watchlistItems}>
          <MyListView profileName={activeProfile.name} />
        </WatchlistProvider>
      </main>
    </div>
  );
}

export default function MyListPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#141414] px-6 pt-28">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="h-10 w-56 animate-pulse rounded bg-white/10" />
            <div className="flex flex-wrap gap-4">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="aspect-[2/3] w-[170px] animate-pulse rounded-md bg-white/5"
                />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <MyListContent />
    </Suspense>
  );
}
