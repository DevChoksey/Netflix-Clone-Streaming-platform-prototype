import { NextRequest, NextResponse } from "next/server";
import { getUserProfilesState } from "@/lib/profiles";
import { getMediaDetails } from "@/lib/tmdb/client";
import type { MediaType } from "@/types/media";

function parseMediaType(raw: string): MediaType | null {
  if (raw === "movie" || raw === "tv") return raw;
  return null;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ type: string; id: string }> }
) {
  const { user, activeProfile } = await getUserProfilesState();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { type, id } = await params;
  const mediaType = parseMediaType(type);
  const parsedId = Number(id);

  if (!mediaType || !Number.isInteger(parsedId) || parsedId <= 0) {
    return NextResponse.json(
      { error: "Invalid media type or ID" },
      { status: 400 }
    );
  }

  const details = await getMediaDetails(
    parsedId,
    mediaType,
    activeProfile?.is_kids ?? false
  );

  if (!details) {
    return NextResponse.json({ error: "Title not found" }, { status: 404 });
  }

  return NextResponse.json(details);
}
