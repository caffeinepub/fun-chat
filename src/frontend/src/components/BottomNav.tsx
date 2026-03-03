import { Home, MessageCircle, User } from "lucide-react";

interface BottomNavProps {
  active: "home" | "inbox" | "profile";
  onChange: (page: string) => void;
}

export default function BottomNav({ active, onChange }: BottomNavProps) {
  const items = [
    { id: "home", icon: Home, label: "Home", ocid: "nav.home_link" },
    {
      id: "inbox",
      icon: MessageCircle,
      label: "Inbox",
      ocid: "nav.inbox_link",
    },
    { id: "profile", icon: User, label: "Profile", ocid: "nav.profile_link" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-[480px] mx-auto bottom-nav bg-card border-t border-border z-50">
      <div className="flex items-center justify-around h-16">
        {items.map(({ id, icon: Icon, label, ocid }) => {
          const isActive = active === id;
          return (
            <button
              type="button"
              key={id}
              data-ocid={ocid}
              onClick={() => onChange(id)}
              className={`flex flex-col items-center gap-1 px-4 py-2 transition-all ${
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon
                className={`w-5 h-5 transition-all ${isActive ? "scale-110" : ""}`}
              />
              <span className="text-xs font-body font-medium">{label}</span>
              {isActive && (
                <span className="absolute bottom-0 w-8 h-0.5 gradient-primary rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
