export interface ProfileAvatar {
  id: string;
  label: string;
  gradient: string;
  accent: string;
  badgeText?: string;
}

export const PROFILE_AVATARS: ProfileAvatar[] = [
  {
    id: "crimson",
    label: "Crimson Classic",
    gradient: "from-[#e50914] via-[#b20710] to-[#560308]",
    accent: "#ff6b72",
  },
  {
    id: "cobalt",
    label: "Midnight Blue",
    gradient: "from-[#2563eb] via-[#1d4ed8] to-[#0f172a]",
    accent: "#93c5fd",
  },
  {
    id: "emerald",
    label: "Emerald Noir",
    gradient: "from-[#10b981] via-[#047857] to-[#064e3b]",
    accent: "#6ee7b7",
  },
  {
    id: "amber",
    label: "Golden Cinema",
    gradient: "from-[#f59e0b] via-[#d97706] to-[#78350f]",
    accent: "#fde68a",
  },
  {
    id: "violet",
    label: "Neon Violet",
    gradient: "from-[#8b5cf6] via-[#6d28d9] to-[#2e1065]",
    accent: "#c4b5fd",
  },
  {
    id: "sunny-kids",
    label: "Kids Bright",
    gradient: "from-[#ec4899] via-[#f97316] to-[#eab308]",
    accent: "#ffffff",
    badgeText: "KIDS",
  },
];

export function getProfileAvatar(avatarId: string | null | undefined): ProfileAvatar {
  return (
    PROFILE_AVATARS.find((avatar) => avatar.id === avatarId) ??
    PROFILE_AVATARS[0]
  );
}
