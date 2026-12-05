import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { WatchlistProvider } from "@/components/browse/WatchlistContext";
import { SearchWorkspace } from "@/components/search/SearchWorkspace";
import { getUserProfilesState } from "@/lib/profiles";
import { searchMedia } from "@/lib/tmdb/client";
import { getProfileWatchlist } from "@/lib/user-library";

async function SearchContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const [{ user, profiles, activeProfile }, params] = await Promise.all([
    getUserProfilesState(),
    searchParams,
  ]);

  if (!user) {
    redirect("/login?next=/search");
  }

  if (!activeProfile) {
    redirect("/profiles");
  }

  const rawQuery = typeof params.q === "string" ? params.q.trim() : "";
  const [initialData, watchlistItems] = await Promise.all([
    searchMedia(rawQuery, activeProfile.is_kids),
    getProfileWatchlist(user.id, activeProfile.id),
  ]);

  return (
    <div className="min-h-screen bg-[#141414]">
      <Navbar
        activeProfile={activeProfile}
        profiles={profiles}
        userEmail={user.email}
        activeSection="search"
        initialSearchQuery={rawQuery}
      />
      <main>
        <WatchlistProvider initialItems={watchlistItems}>
          <SearchWorkspace
            initialQuery={rawQuery}
            initialResults={initialData.results}
            initialSource={initialData.source}
            isKids={activeProfile.is_kids}
          />
        </WatchlistProvider>
      </main>
    </div>
  );
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#141414] px-6 pt-28">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="h-12 w-full animate-pulse rounded-xl bg-white/5" />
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
      <SearchContent searchParams={searchParams} />
    </Suspense>
  );
}
