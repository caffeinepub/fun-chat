import { Badge } from "@/components/ui/badge";
import { Role } from "../backend.d";

interface RoleBadgeProps {
  role: Role | null | undefined;
  size?: "sm" | "md";
}

const roleConfig: Record<Role, { label: string; className: string }> = {
  [Role.admin]: {
    label: "Admin",
    className: "bg-red-500/20 text-red-400 border-red-500/30",
  },
  [Role.hostAdmin]: {
    label: "Host Admin",
    className: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  },
  [Role.host]: {
    label: "Host",
    className: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  },
  [Role.agency]: {
    label: "Agency",
    className: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  },
  [Role.user]: {
    label: "User",
    className: "bg-muted text-muted-foreground border-border",
  },
};

export default function RoleBadge({ role, size = "sm" }: RoleBadgeProps) {
  if (!role) return null;
  const config = roleConfig[role] ?? roleConfig[Role.user];
  return (
    <Badge
      className={`${config.className} border ${size === "sm" ? "text-xs" : "text-sm"} font-body`}
      variant="outline"
    >
      {config.label}
    </Badge>
  );
}
