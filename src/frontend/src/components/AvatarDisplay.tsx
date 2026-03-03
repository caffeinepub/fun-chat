interface AvatarDisplayProps {
  avatarUrl?: string;
  displayName: string;
  size?: "sm" | "md" | "lg" | "xl";
  speaking?: boolean;
}

const GRADIENT_PRESETS = [
  "from-purple-500 to-pink-500",
  "from-blue-500 to-cyan-500",
  "from-orange-500 to-red-500",
  "from-green-500 to-teal-500",
  "from-indigo-500 to-violet-500",
  "from-pink-500 to-rose-500",
  "from-amber-500 to-orange-500",
  "from-cyan-500 to-blue-500",
];

function getGradient(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return GRADIENT_PRESETS[Math.abs(hash) % GRADIENT_PRESETS.length];
}

const sizeMap = {
  sm: "w-8 h-8 text-sm",
  md: "w-10 h-10 text-base",
  lg: "w-14 h-14 text-xl",
  xl: "w-20 h-20 text-2xl",
};

export default function AvatarDisplay({
  avatarUrl,
  displayName,
  size = "md",
  speaking = false,
}: AvatarDisplayProps) {
  const gradient = getGradient(displayName);
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={`${sizeMap[size]} rounded-full flex items-center justify-center font-display font-bold text-white bg-gradient-to-br ${gradient} flex-shrink-0 relative ${speaking ? "speaking-ring" : ""}`}
    >
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={displayName}
          className="w-full h-full rounded-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}
