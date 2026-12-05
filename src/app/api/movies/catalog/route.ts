import { NextRequest, NextResponse } from "next/server";
import { getUserProfilesState } from "@/lib/profiles";
import { getBrowseCatalog } from "@/lib/tmdb/client";
import type { CatalogFilterType } from "@/types/media";

function parseFilterType(raw: string | null): CatalogFilterType {
  if (raw === "tv" || raw === "movie") return raw;
  return "all";
}

export async function GET(request: NextRequest) {
  const { user, activeProfile } = await getUserProfilesState();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const filterType = parseFilterType(request.nextUrl.searchParams.get("type"));
  const catalog = await getBrowseCatalog({
    filterType,
    isKids: activeProfile?.is_kids ?? false,
  });

  return NextResponse.json(catalog);
}
