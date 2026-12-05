import { NextRequest, NextResponse } from "next/server";
import { getUserProfilesState } from "@/lib/profiles";
import { searchMedia } from "@/lib/tmdb/client";

export async function GET(request: NextRequest) {
  const { user, activeProfile } = await getUserProfilesState();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const query = request.nextUrl.searchParams.get("q") ?? "";
  const data = await searchMedia(query, activeProfile?.is_kids ?? false);
  return NextResponse.json(data);
}
