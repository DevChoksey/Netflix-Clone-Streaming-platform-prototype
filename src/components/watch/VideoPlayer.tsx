"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Film,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipForward,
  Video,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { EpisodeItem, MediaDetails } from "@/types/media";

interface VideoPlayerProps {
  details: MediaDetails;
  activeEpisode?: EpisodeItem | null;
  nextEpisode?: EpisodeItem | null;
  profileName: string;
  initialProgressSeconds?: number;
}

const FALLBACK_MP4 = "/videos/sample.mp4";
const REMOTE_DEFAULT_MP4 = "https://media.w3.org/2010/05/sintel/trailer.mp4";

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function VideoPlayer({
  details,
  activeEpisode,
  nextEpisode,
  profileName,
  initialProgressSeconds = 0,
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didSeekInitialRef = useRef(false);
  const lastSyncedAtRef = useRef(0);

  const hasTrailer = Boolean(details.trailerYoutubeKey);
  const [mode, setMode] = useState<"stream" | "trailer">(
    hasTrailer && !details.sampleVideoUrl ? "trailer" : "stream"
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(initialProgressSeconds);
  const [duration, setDuration] = useState(0);
  const [showHud, setShowHud] = useState(true);
  const [streamIndex, setStreamIndex] = useState(0);
  const [videoError, setVideoError] = useState(false);
  const [syncBadge, setSyncBadge] = useState(false);

  const streamCandidates = [
    details.sampleVideoUrl,
    REMOTE_DEFAULT_MP4,
    FALLBACK_MP4,
  ].filter((url, idx, arr): url is string => Boolean(url) && arr.indexOf(url) === idx);
  const streamUrl = streamCandidates[streamIndex] ?? FALLBACK_MP4;

  const persistProgress = (
    seconds: number,
    totalDuration: number,
    completed = false,
    keepalive = false
  ) => {
    if (seconds < 1 && !completed) return;

    fetch("/api/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive,
      body: JSON.stringify({
        tmdbId: details.id,
        mediaType: details.mediaType,
        title: details.title,
        posterPath: details.posterPath,
        backdropPath: details.backdropPath,
        seasonNumber: activeEpisode?.seasonNumber ?? 0,
        episodeNumber: activeEpisode?.episodeNumber ?? 0,
        progressSeconds: Math.floor(seconds),
        durationSeconds: Math.floor(totalDuration || 0),
        completed,
      }),
    })
      .then((res) => {
        if (res.ok && !keepalive) {
          setSyncBadge(true);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    const handlePageHide = () => {
      const video = videoRef.current;
      if (video && mode === "stream" && video.currentTime >= 1) {
        persistProgress(video.currentTime, video.duration, false, true);
      }
    };
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      window.removeEventListener("pagehide", handlePageHide);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [details.id, details.mediaType, activeEpisode?.seasonNumber, activeEpisode?.episodeNumber, mode]);

  const scheduleHideHud = () => {
    setShowHud(true);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      if (isPlaying) setShowHud(false);
    }, 2800);
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video || mode !== "stream") return;
    if (video.paused) {
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
    scheduleHideHud();
  };

  const skipSeconds = (delta: number) => {
    const video = videoRef.current;
    if (!video || mode !== "stream") return;
    video.currentTime = Math.max(
      0,
      Math.min(video.duration || Infinity, video.currentTime + delta)
    );
    scheduleHideHud();
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
    scheduleHideHud();
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else {
      void el.requestFullscreen().catch(() => {});
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (mode !== "stream") return;
      if (event.code === "Space") {
        event.preventDefault();
        const video = videoRef.current;
        if (!video) return;
        if (video.paused) void video.play().catch(() => {});
        else video.pause();
      } else if (event.code === "ArrowRight") {
        const video = videoRef.current;
        if (video) video.currentTime = Math.min(video.duration || Infinity, video.currentTime + 10);
      } else if (event.code === "ArrowLeft") {
        const video = videoRef.current;
        if (video) video.currentTime = Math.max(0, video.currentTime - 10);
      } else if (event.key.toLowerCase() === "m") {
        const video = videoRef.current;
        if (video) {
          video.muted = !video.muted;
          setIsMuted(video.muted);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode]);

  const episodeLabel = activeEpisode
    ? `S${activeEpisode.seasonNumber}:E${activeEpisode.episodeNumber} · ${activeEpisode.name}`
    : null;

  const progressPercent =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={scheduleHideHud}
      className="relative flex min-h-screen w-full flex-col justify-center overflow-hidden bg-black"
    >
      {/* Top Overlay Header */}
      <div
        className={`absolute left-0 right-0 top-0 z-30 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-b from-black/90 via-black/55 to-transparent px-4 py-4 transition-opacity duration-300 sm:px-8 ${
          showHud || mode === "trailer" ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="flex items-center gap-4">
          <Link
            href="/browse"
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Browse</span>
          </Link>

          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold text-white sm:text-lg">
              {details.title}
            </h1>
            {episodeLabel ? (
              <p className="truncate text-xs text-neutral-300">
                {episodeLabel}
                {syncBadge ? " · Progress synced" : ""}
              </p>
            ) : (
              <p className="text-xs text-neutral-400">
                {details.releaseYear} · {details.maturityRating} · Watching as{" "}
                {profileName}
                {syncBadge ? " · Progress synced" : ""}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasTrailer && (
            <div className="flex items-center rounded-lg border border-white/15 bg-black/60 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setMode("stream")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  mode === "stream"
                    ? "bg-[#e50914] text-white"
                    : "text-neutral-300 hover:text-white"
                }`}
              >
                <Film className="h-3.5 w-3.5" />
                <span>Sample Stream</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("trailer")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  mode === "trailer"
                    ? "bg-[#e50914] text-white"
                    : "text-neutral-300 hover:text-white"
                }`}
              >
                <Video className="h-3.5 w-3.5" />
                <span>Official Trailer</span>
              </button>
            </div>
          )}

          {nextEpisode && (
            <Link
              href={`/watch/tv/${details.id}?season=${nextEpisode.seasonNumber}&episode=${nextEpisode.episodeNumber}`}
              className="inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-2 text-xs font-bold text-black transition hover:bg-neutral-200"
            >
              <span>Next Ep</span>
              <SkipForward className="h-3.5 w-3.5 fill-current" />
            </Link>
          )}
        </div>
      </div>

      {/* Main Video Canvas */}
      {mode === "trailer" && details.trailerYoutubeKey ? (
        <div className="mx-auto aspect-video w-full max-w-6xl px-2 pt-14 sm:px-6">
          <iframe
            title={`${details.title} Official Trailer`}
            src={`https://www.youtube-nocookie.com/embed/${details.trailerYoutubeKey}?autoplay=1&rel=0`}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="h-full w-full rounded-lg border border-white/10"
          />
        </div>
      ) : (
        <div className="relative flex h-screen w-full items-center justify-center bg-black">
          {videoError ? (
            <div className="max-w-md space-y-4 rounded-xl border border-white/15 bg-[#181818] p-6 text-center">
              <p className="text-base font-bold text-white">
                Video stream unavailable
              </p>
              <p className="text-xs text-neutral-400">
                Sample MP4 playback could not be loaded right now.
                {hasTrailer
                  ? " You can switch to the Official Trailer instead."
                  : ""}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {hasTrailer && (
                  <button
                    type="button"
                    onClick={() => {
                      setVideoError(false);
                      setMode("trailer");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md bg-white px-4 py-2 text-xs font-bold text-black transition hover:bg-neutral-200"
                  >
                    <Video className="h-3.5 w-3.5" />
                    <span>Watch Official Trailer</span>
                  </button>
                )}
                <Link
                  href="/browse"
                  className="inline-block rounded-md bg-[#e50914] px-4 py-2 text-xs font-semibold text-white"
                >
                  Return to Browse
                </Link>
              </div>
            </div>
          ) : (
            <video
              ref={videoRef}
              src={streamUrl}
              playsInline
              onClick={togglePlay}
              onPlay={() => {
                setIsPlaying(true);
                scheduleHideHud();
              }}
              onPause={(e) => {
                setIsPlaying(false);
                setShowHud(true);
                persistProgress(
                  e.currentTarget.currentTime,
                  e.currentTarget.duration,
                  false
                );
              }}
              onTimeUpdate={(e) => {
                const nowTime = e.currentTarget.currentTime;
                const totalDur = e.currentTarget.duration;
                setCurrentTime(nowTime);
                const nowMs = Date.now();
                if (nowMs - lastSyncedAtRef.current >= 6000) {
                  lastSyncedAtRef.current = nowMs;
                  persistProgress(nowTime, totalDur, false);
                }
              }}
              onLoadedMetadata={(e) => {
                const totalDur = e.currentTarget.duration;
                setDuration(totalDur);
                if (
                  !didSeekInitialRef.current &&
                  initialProgressSeconds > 2 &&
                  totalDur > initialProgressSeconds + 5
                ) {
                  didSeekInitialRef.current = true;
                  e.currentTarget.currentTime = initialProgressSeconds;
                  setCurrentTime(initialProgressSeconds);
                }
              }}
              onEnded={(e) => {
                setIsPlaying(false);
                setShowHud(true);
                persistProgress(
                  e.currentTarget.duration,
                  e.currentTarget.duration,
                  true
                );
              }}
              onError={() => {
                if (streamIndex + 1 < streamCandidates.length) {
                  setStreamIndex((prev) => prev + 1);
                } else {
                  setVideoError(true);
                }
              }}
              className="max-h-screen w-full cursor-pointer object-contain"
            />
          )}

          {/* Center Play Button Overlay when paused */}
          {!isPlaying && !videoError && (
            <button
              type="button"
              onClick={togglePlay}
              aria-label="Play video"
              className="absolute z-20 flex h-20 w-20 items-center justify-center rounded-full border border-white/30 bg-black/60 text-white backdrop-blur-md transition hover:scale-105 hover:bg-[#e50914]"
            >
              <Play className="ml-1 h-9 w-9 fill-current" />
            </button>
          )}

          {/* Bottom Custom Controls */}
          {!videoError && (
            <div
              className={`absolute bottom-0 left-0 right-0 z-30 space-y-3 bg-gradient-to-t from-black/95 via-black/70 to-transparent px-4 pb-6 pt-12 transition-opacity duration-300 sm:px-8 ${
                showHud ? "opacity-100" : "opacity-0"
              }`}
            >
              {/* Scrubbable Progress Bar */}
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  aria-label="Seek video timeline"
                  min={0}
                  max={duration || 100}
                  value={currentTime}
                  onChange={(e) => {
                    const nextTime = Number(e.target.value);
                    if (videoRef.current) {
                      videoRef.current.currentTime = nextTime;
                    }
                    setCurrentTime(nextTime);
                  }}
                  style={{
                    background: `linear-gradient(to right, #e50914 ${progressPercent}%, rgba(255,255,255,0.25) ${progressPercent}%)`,
                  }}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-[#e50914]"
                />
                <span className="shrink-0 font-mono text-xs text-neutral-300">
                  {formatClock(currentTime)} / {formatClock(duration)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 sm:gap-5">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? "Pause" : "Play"}
                    className="rounded-full p-1.5 text-white transition hover:bg-white/10"
                  >
                    {isPlaying ? (
                      <Pause className="h-6 w-6 fill-current" />
                    ) : (
                      <Play className="h-6 w-6 fill-current" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => skipSeconds(-10)}
                    aria-label="Rewind 10 seconds"
                    className="inline-flex items-center gap-1 rounded-full p-1.5 text-xs font-semibold text-neutral-200 transition hover:bg-white/10 hover:text-white"
                  >
                    <RotateCcw className="h-5 w-5" />
                    <span className="hidden sm:inline">10s</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => skipSeconds(10)}
                    aria-label="Forward 10 seconds"
                    className="inline-flex items-center gap-1 rounded-full p-1.5 text-xs font-semibold text-neutral-200 transition hover:bg-white/10 hover:text-white"
                  >
                    <RotateCw className="h-5 w-5" />
                    <span className="hidden sm:inline">10s</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? "Unmute" : "Mute"}
                    className="rounded-full p-1.5 text-neutral-200 transition hover:bg-white/10 hover:text-white"
                  >
                    {isMuted ? (
                      <VolumeX className="h-5 w-5" />
                    ) : (
                      <Volume2 className="h-5 w-5" />
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <span className="hidden text-xs text-neutral-400 sm:inline">
                    Space: Play/Pause · ←/→: ±10s · M: Mute
                  </span>
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                    className="rounded-full p-1.5 text-neutral-200 transition hover:bg-white/10 hover:text-white"
                  >
                    {isFullscreen ? (
                      <Minimize className="h-5 w-5" />
                    ) : (
                      <Maximize className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
