import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { BrowseFeed } from "@/components/browse/BrowseFeed";
import { WatchlistProvider } from "@/components/browse/WatchlistContext";
import { getUserProfilesState } from "@/lib/profiles";
import { getBrowseCatalog } from "@/lib/tmdb/client";
import {
  getProfileContinueWatching,
  getProfileWatchlist,
} from "@/lib/user-library";
import type { CatalogFilterType } from "@/types/media";

function parseFilterType(raw: string | string[] | undefined): CatalogFilterType {
  if (raw === "tv" || raw === "movie") return raw;
  return "all";
}

async function BrowseContent({
  searchParams,
}: {
  searchParams: Promise<{ type?: string | string[] }>;
}) {
  const [{ user, profiles, activeProfile }, resolvedParams] = await Promise.all([
    getUserProfilesState(),
    searchParams,
  ]);

  if (!user) {
    redirect("/login?next=/browse");
  }

  if (!activeProfile) {
    redirect("/profiles");
  }

  const filterType = parseFilterType(resolvedParams.type);
  const [catalog, watchlistItems, continueWatching] = await Promise.all([
    getBrowseCatalog({
      filterType,
      isKids: activeProfile.is_kids,
    }),
    getProfileWatchlist(user.id, activeProfile.id),
    getProfileContinueWatching(user.id, activeProfile.id),
  ]);

  return (
    <div className="min-h-screen bg-[#141414]">
      <Navbar
        activeProfile={activeProfile}
        profiles={profiles}
        userEmail={user.email}
        activeFilterType={filterType}
      />
      <main>
        <WatchlistProvider initialItems={watchlistItems}>
          <BrowseFeed
            catalog={catalog}
            initialContinueWatching={continueWatching}
            profileName={activeProfile.name}
            isKids={activeProfile.is_kids}
          />
        </WatchlistProvider>
      </main>
    </div>
  );
}

export default function BrowsePage({ searchParams }: PageProps<"/browse">) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#141414]">
          <div className="h-[72vh] w-full animate-pulse bg-neutral-900" />
          <div className="mx-auto -mt-14 max-w-7xl space-y-8 px-4 sm:px-8">
            {[0, 1].map((row) => (
              <div key={row} className="space-y-3">
                <div className="h-6 w-48 animate-pulse rounded bg-white/10" />
                <div className="flex gap-3.5 overflow-hidden">
                  {[0, 1, 2, 3, 4].map((card) => (
                    <div
                      key={card}
                      className="aspect-video w-[260px] shrink-0 animate-pulse rounded-md bg-white/5"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      }
    >
      <BrowseContent searchParams={searchParams} />
    </Suspense>
  );
}
