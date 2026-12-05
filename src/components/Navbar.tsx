"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { ChevronDown, LogOut, Search, Users, X } from "lucide-react";
import { signOutAction } from "@/app/(auth)/actions";
import { selectProfileAction } from "@/app/profiles/actions";
import { ProfileAvatarTile } from "@/components/profiles/ProfileAvatarTile";
import type { ProfileRow } from "@/types/database";
import type { CatalogFilterType } from "@/types/media";

export type NavbarSection = "all" | "tv" | "movie" | "search" | "my-list";

interface NavbarProps {
  activeProfile: ProfileRow;
  profiles: ProfileRow[];
  userEmail?: string | null;
  activeFilterType?: CatalogFilterType;
  activeSection?: NavbarSection;
  initialSearchQuery?: string;
}

const NAV_ITEMS: Array<{
  label: string;
  href: string;
  sectionKey: NavbarSection;
}> = [
  { label: "Home", href: "/browse", sectionKey: "all" },
  { label: "TV Shows", href: "/browse?type=tv", sectionKey: "tv" },
  { label: "Movies", href: "/browse?type=movie", sectionKey: "movie" },
  { label: "Search", href: "/search", sectionKey: "search" },
  { label: "My List", href: "/my-list", sectionKey: "my-list" },
];

export function Navbar({
  activeProfile,
  profiles,
  userEmail,
  activeFilterType,
  activeSection,
  initialSearchQuery = "",
}: NavbarProps) {
  const currentSection = activeSection ?? activeFilterType;
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(
    Boolean(initialSearchQuery.trim())
  );
  const [searchValue, setSearchValue] = useState(initialSearchQuery);
  const [isSwitching, startSwitching] = useTransition();
  const menuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const otherProfiles = profiles.filter((p) => p.id !== activeProfile.id);

  const handleQuickSwitch = (profileId: number) => {
    setMenuOpen(false);
    startSwitching(async () => {
      await selectProfileAction(profileId);
    });
  };

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = searchValue.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? "border-b border-white/10 bg-[#141414]/95 backdrop-blur-md"
          : "bg-gradient-to-b from-black/85 via-black/45 to-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <div className="flex items-center gap-7">
          <Link
            href="/browse"
            className="text-2xl font-black tracking-tighter text-[#e50914] sm:text-3xl"
          >
            NETFLIX
          </Link>

          <nav className="hidden items-center gap-5 md:flex" aria-label="Main">
            {NAV_ITEMS.map((item) => {
              const isActive = item.sectionKey === currentSection;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`text-sm transition ${
                    isActive
                      ? "font-bold text-white"
                      : "font-medium text-neutral-300 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          {activeProfile.is_kids && (
            <span className="hidden rounded bg-amber-400/20 px-2 py-0.5 text-[11px] font-bold tracking-wider text-amber-300 sm:inline-block">
              KIDS
            </span>
          )}

          {/* Expandable Search Bar */}
          {searchOpen ? (
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-1.5 rounded-md border border-white/40 bg-black/80 px-2.5 py-1.5 backdrop-blur-md"
            >
              <Search className="h-4 w-4 shrink-0 text-neutral-300" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Titles, genres..."
                aria-label="Search titles and genres"
                className="w-32 bg-transparent text-xs text-white placeholder-neutral-400 outline-none sm:w-48"
              />
              <button
                type="button"
                onClick={() => {
                  setSearchValue("");
                  setSearchOpen(false);
                }}
                aria-label="Close search bar"
                className="rounded p-0.5 text-neutral-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
              className="rounded-full p-2 text-neutral-300 transition hover:bg-white/10 hover:text-white"
            >
              <Search className="h-4 w-4" />
            </button>
          )}

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              disabled={isSwitching}
              className="flex items-center gap-2 rounded-md p-1 transition hover:bg-white/10"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              <ProfileAvatarTile
                avatarId={activeProfile.avatar_id}
                isKids={activeProfile.is_kids}
                size="sm"
              />
              <span className="hidden max-w-[100px] truncate text-xs font-medium text-neutral-200 sm:inline">
                {activeProfile.name}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-neutral-300 transition-transform ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-60 rounded-lg border border-white/15 bg-[#181818]/95 py-2 shadow-2xl backdrop-blur-md"
              >
                <div className="border-b border-white/10 px-4 py-2.5">
                  <p className="truncate text-xs font-semibold text-white">
                    {activeProfile.name}
                  </p>
                  {userEmail && (
                    <p className="truncate text-[11px] text-neutral-400">
                      {userEmail}
                    </p>
                  )}
                </div>

                {otherProfiles.length > 0 && (
                  <div className="border-b border-white/10 py-1.5">
                    <p className="px-4 py-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                      Switch Profile
                    </p>
                    {otherProfiles.map((profile) => (
                      <button
                        key={profile.id}
                        type="button"
                        onClick={() => handleQuickSwitch(profile.id)}
                        className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs text-neutral-200 transition hover:bg-white/10 hover:text-white"
                      >
                        <ProfileAvatarTile
                          avatarId={profile.avatar_id}
                          isKids={profile.is_kids}
                          size="sm"
                        />
                        <span className="flex-1 truncate">{profile.name}</span>
                        {profile.is_kids && (
                          <span className="text-[10px] font-bold text-amber-300">
                            KIDS
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                <div className="py-1">
                  <Link
                    href="/profiles"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-neutral-200 transition hover:bg-white/10 hover:text-white"
                  >
                    <Users className="h-3.5 w-3.5 text-neutral-400" />
                    <span>Manage Profiles</span>
                  </Link>

                  <form action={signOutAction}>
                    <button
                      type="submit"
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs text-red-300 transition hover:bg-white/10 hover:text-red-200"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile horizontal filter tabs */}
      <div className="flex items-center gap-3 overflow-x-auto px-4 pb-3 md:hidden">
        {NAV_ITEMS.map((item) => {
          const isActive = item.sectionKey === currentSection;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs transition ${
                isActive
                  ? "border-white bg-white font-semibold text-black"
                  : "border-white/25 bg-black/40 text-neutral-200"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
