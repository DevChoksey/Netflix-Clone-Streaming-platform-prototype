import { NextRequest, NextResponse } from "next/server";
import { getUserProfilesState } from "@/lib/profiles";
import { getTvSeasonEpisodes } from "@/lib/tmdb/client";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; season: string }> }
) {
  const { user } = await getUserProfilesState();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, season } = await params;
  const parsedId = Number(id);
  const parsedSeason = Number(season);

  if (
    !Number.isInteger(parsedId) ||
    parsedId <= 0 ||
    !Number.isInteger(parsedSeason) ||
    parsedSeason < 0
  ) {
    return NextResponse.json(
      { error: "Invalid series ID or season number" },
      { status: 400 }
    );
  }

  const episodes = await getTvSeasonEpisodes(parsedId, parsedSeason);
  return NextResponse.json({ episodes });
}
