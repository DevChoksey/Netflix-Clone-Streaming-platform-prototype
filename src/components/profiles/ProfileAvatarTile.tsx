import { getProfileAvatar } from "@/lib/profile-avatars";

interface ProfileAvatarTileProps {
  avatarId: string;
  isKids?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "h-8 w-8 rounded",
  md: "h-12 w-12 rounded-md",
  lg: "h-28 w-28 sm:h-36 sm:w-36 rounded-lg",
};

export function ProfileAvatarTile({
  avatarId,
  isKids = false,
  size = "lg",
  className = "",
}: ProfileAvatarTileProps) {
  const avatar = getProfileAvatar(avatarId);
  const isSmall = size === "sm";

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${avatar.gradient} shadow-inner ${SIZE_CLASSES[size]} ${className}`}
    >
      {/* Minimalist Netflix-inspired avatar face */}
      <svg
        viewBox="0 0 100 100"
        className={isSmall ? "h-5 w-5" : "h-3/5 w-3/5"}
        aria-hidden="true"
      >
        <circle cx="34" cy="40" r="6.5" fill="rgba(255,255,255,0.95)" />
        <circle cx="66" cy="40" r="6.5" fill="rgba(255,255,255,0.95)" />
        <path
          d="M 28 63 Q 50 78 72 60"
          fill="none"
          stroke="rgba(255,255,255,0.95)"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
      </svg>

      {(isKids || avatar.badgeText) && !isSmall && (
        <span className="absolute bottom-2 right-2 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider text-amber-300 backdrop-blur-sm">
          KIDS
        </span>
      )}
    </div>
  );
}
