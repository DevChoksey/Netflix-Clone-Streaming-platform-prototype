"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { Check, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  createProfileAction,
  deleteProfileAction,
  selectProfileAction,
  updateProfileAction,
  type ProfileActionState,
} from "@/app/profiles/actions";
import { ProfileAvatarTile } from "@/components/profiles/ProfileAvatarTile";
import { MATURITY_LABELS, MATURITY_RATINGS } from "@/lib/maturity";
import { PROFILE_AVATARS } from "@/lib/profile-avatars";
import type { ProfileRow } from "@/types/database";

interface ProfileManagerProps {
  profiles: ProfileRow[];
  activeProfileId: number | null;
  maxProfiles: number;
}

const INITIAL_ACTION_STATE: ProfileActionState = {
  error: null,
  success: false,
};

function ProfileModal({
  mode,
  initialProfile,
  canDelete,
  onClose,
}: {
  mode: "create" | "edit";
  initialProfile?: ProfileRow;
  canDelete: boolean;
  onClose: () => void;
}) {
  const isEdit = mode === "edit" && Boolean(initialProfile);
  const action = isEdit ? updateProfileAction : createProfileAction;
  const [state, formAction, isPending] = useActionState(
    action,
    INITIAL_ACTION_STATE
  );
  const [isDeleting, startDelete] = useTransition();
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [avatarId, setAvatarId] = useState(
    initialProfile?.avatar_id ?? "crimson"
  );
  const [isKids, setIsKids] = useState(initialProfile?.is_kids ?? false);
  const [maturity, setMaturity] = useState(
    initialProfile?.maturity_max_rating ?? "TV-MA"
  );

  useEffect(() => {
    if (state.success) {
      onClose();
    }
  }, [state.success, onClose]);

  const handleKidsChange = (checked: boolean) => {
    setIsKids(checked);
    if (checked && !["G", "TV-Y", "PG", "TV-PG"].includes(maturity)) {
      setMaturity("TV-PG");
    } else if (!checked && maturity === "TV-PG") {
      setMaturity("TV-MA");
    }
  };

  const handleDelete = () => {
    if (!initialProfile) return;
    setDeleteError(null);
    startDelete(async () => {
      const res = await deleteProfileAction(initialProfile.id);
      if (res.error) {
        setDeleteError(res.error);
      } else {
        onClose();
      }
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-white/15 bg-[#181818] p-6 shadow-2xl sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 id="profile-modal-title" className="text-2xl font-bold text-white">
            {isEdit ? "Edit Profile" : "Add Profile"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-neutral-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {(state.error || deleteError) && (
          <div className="mb-5 rounded-md border border-[#e50914]/50 bg-[#e50914]/15 px-3.5 py-2.5 text-xs text-red-200">
            {state.error ?? deleteError}
          </div>
        )}

        <form action={formAction} className="space-y-5">
          {isEdit && initialProfile ? (
            <input type="hidden" name="profileId" value={initialProfile.id} />
          ) : null}
          <input type="hidden" name="avatarId" value={avatarId} />

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <ProfileAvatarTile
              avatarId={avatarId}
              isKids={isKids}
              size="md"
              className="h-20 w-20 shrink-0"
            />
            <div className="flex-1 space-y-1.5">
              <label
                htmlFor="profile-name"
                className="block text-xs font-medium text-neutral-300"
              >
                Profile Name
              </label>
              <input
                id="profile-name"
                name="name"
                type="text"
                required
                minLength={1}
                maxLength={32}
                defaultValue={initialProfile?.name ?? ""}
                placeholder="e.g. Dev, Family, Kids"
                className="w-full rounded-md border border-white/15 bg-[#252525] px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 outline-none focus:border-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-neutral-300">Choose Avatar</p>
            <div className="grid grid-cols-6 gap-2.5">
              {PROFILE_AVATARS.map((item) => {
                const selected = item.id === avatarId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAvatarId(item.id)}
                    title={item.label}
                    className={`relative flex items-center justify-center rounded-md p-1 transition ${
                      selected
                        ? "ring-2 ring-white ring-offset-2 ring-offset-[#181818]"
                        : "opacity-75 hover:opacity-100"
                    }`}
                  >
                    <ProfileAvatarTile avatarId={item.id} size="md" />
                    {selected && (
                      <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-black">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 rounded-lg border border-white/10 bg-black/30 p-4 sm:grid-cols-2">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                name="isKids"
                checked={isKids}
                onChange={(e) => handleKidsChange(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#e50914]"
              />
              <div>
                <span className="block text-sm font-medium text-white">
                  Kids Profile
                </span>
                <span className="text-xs text-neutral-400">
                  Limits catalog to family-friendly titles.
                </span>
              </div>
            </label>

            <div className="space-y-1.5">
              <label
                htmlFor="maturityMaxRating"
                className="block text-xs font-medium text-neutral-300"
              >
                Max Maturity Rating
              </label>
              <select
                id="maturityMaxRating"
                name="maturityMaxRating"
                value={maturity}
                onChange={(e) => setMaturity(e.target.value)}
                className="w-full rounded-md border border-white/15 bg-[#252525] px-3 py-2 text-xs text-white outline-none focus:border-white"
              >
                {MATURITY_RATINGS.filter((rating) =>
                  isKids
                    ? ["G", "TV-Y", "PG", "TV-PG"].includes(rating)
                    : true
                ).map((rating) => (
                  <option key={rating} value={rating}>
                    {MATURITY_LABELS[rating]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
            {isEdit && canDelete ? (
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting || isPending}
                className="inline-flex items-center gap-1.5 rounded-md border border-red-500/40 px-3.5 py-2 text-xs font-medium text-red-300 transition hover:bg-red-500/15 disabled:opacity-50"
              >
                {isDeleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                <span>Delete Profile</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-white/20 px-4 py-2 text-sm font-medium text-neutral-300 transition hover:border-white hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending || isDeleting}
                className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2 text-sm font-semibold text-black transition hover:bg-[#e50914] hover:text-white disabled:opacity-50"
              >
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{isEdit ? "Save Changes" : "Create Profile"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ProfileManager({
  profiles,
  activeProfileId,
  maxProfiles,
}: ProfileManagerProps) {
  const [isManaging, setIsManaging] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingProfile, setEditingProfile] = useState<ProfileRow | undefined>(
    undefined
  );
  const [selectingId, setSelectingId] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleProfileClick = (profile: ProfileRow) => {
    if (isManaging) {
      setEditingProfile(profile);
      setModalMode("edit");
      return;
    }

    setSelectingId(profile.id);
    startTransition(async () => {
      await selectProfileAction(profile.id);
    });
  };

  const openCreateModal = () => {
    setEditingProfile(undefined);
    setModalMode("create");
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingProfile(undefined);
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
      <h1 className="mb-2 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
        {isManaging ? "Manage Profiles:" : "Who's watching?"}
      </h1>
      <p className="mb-10 text-sm text-neutral-400">
        {isManaging
          ? "Click any profile to update its name, avatar, or maturity level."
          : "Choose a profile to load its personalized watchlist and watch history."}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8">
        {profiles.map((profile) => {
          const isActive = profile.id === activeProfileId;
          const isSelecting = isPending && selectingId === profile.id;

          return (
            <button
              key={profile.id}
              type="button"
              disabled={isPending}
              onClick={() => handleProfileClick(profile)}
              className="group flex flex-col items-center gap-3 focus:outline-none disabled:opacity-70"
            >
              <div
                className={`relative rounded-lg transition duration-200 ${
                  isActive && !isManaging
                    ? "ring-2 ring-[#e50914] ring-offset-4 ring-offset-[#141414]"
                    : "ring-2 ring-transparent group-hover:scale-105 group-hover:ring-white"
                }`}
              >
                <ProfileAvatarTile
                  avatarId={profile.avatar_id}
                  isKids={profile.is_kids}
                  size="lg"
                />

                {isManaging && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/55">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-black/70 text-white transition group-hover:scale-110">
                      <Pencil className="h-5 w-5" />
                    </span>
                  </div>
                )}

                {isSelecting && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/65">
                    <Loader2 className="h-8 w-8 animate-spin text-white" />
                  </div>
                )}
              </div>

              <div className="space-y-0.5">
                <span className="block max-w-[140px] truncate text-sm font-medium text-neutral-300 transition group-hover:text-white sm:text-base">
                  {profile.name}
                </span>
                <span className="block text-[11px] text-neutral-500">
                  {profile.maturity_max_rating}
                  {isActive && !isManaging ? " · Active" : ""}
                </span>
              </div>
            </button>
          );
        })}

        {profiles.length < maxProfiles && (
          <button
            type="button"
            onClick={openCreateModal}
            className="group flex flex-col items-center gap-3 focus:outline-none"
          >
            <div className="flex h-28 w-28 items-center justify-center rounded-lg border-2 border-dashed border-neutral-600 bg-white/[0.03] text-neutral-400 transition group-hover:scale-105 group-hover:border-white group-hover:bg-white/[0.08] group-hover:text-white sm:h-36 sm:w-36">
              <Plus className="h-11 w-11" />
            </div>
            <div className="space-y-0.5">
              <span className="block text-sm font-medium text-neutral-400 transition group-hover:text-white sm:text-base">
                Add Profile
              </span>
              <span className="block text-[11px] text-neutral-600">
                {profiles.length}/{maxProfiles} used
              </span>
            </div>
          </button>
        )}
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => setIsManaging((prev) => !prev)}
          className={`border px-7 py-2.5 text-sm font-medium tracking-wider uppercase transition ${
            isManaging
              ? "border-white bg-white text-black hover:bg-neutral-200"
              : "border-neutral-500 text-neutral-300 hover:border-white hover:text-white"
          }`}
        >
          {isManaging ? "Done" : "Manage Profiles"}
        </button>
      </div>

      {modalMode && (
        <ProfileModal
          mode={modalMode}
          initialProfile={editingProfile}
          canDelete={profiles.length > 1}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
