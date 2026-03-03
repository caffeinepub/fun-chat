import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import type { Room } from "./backend.d";
import BottomNav from "./components/BottomNav";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useCallerUser } from "./hooks/useQueries";
import AdminPanel from "./pages/AdminPanel";
import AgencyDashboard from "./pages/AgencyDashboard";
import AuthPage from "./pages/AuthPage";
import HomePage from "./pages/HomePage";
import HostDashboard from "./pages/HostDashboard";
import InboxPage from "./pages/InboxPage";
import ProfilePage from "./pages/ProfilePage";
import RoomDetailPage from "./pages/RoomDetailPage";

export type Page =
  | "home"
  | "inbox"
  | "profile"
  | "admin"
  | "host"
  | "agency"
  | { type: "room"; room: Room };

export default function App() {
  const { isInitializing } = useInternetIdentity();
  const { data: callerUser, isLoading: isLoadingUser } = useCallerUser();
  const [page, setPage] = useState<Page>("home");

  const navPage =
    typeof page === "string" ? page : page.type === "room" ? "home" : "home";

  if (isInitializing || isLoadingUser) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full gradient-primary animate-pulse" />
          <p className="text-muted-foreground font-body text-sm">
            Loading FUN-CHAT...
          </p>
        </div>
      </div>
    );
  }

  if (!callerUser) {
    return (
      <>
        <AuthPage onRegistered={() => setPage("home")} />
        <Toaster />
      </>
    );
  }

  const renderPage = () => {
    if (typeof page === "object" && page.type === "room") {
      return (
        <RoomDetailPage
          room={page.room}
          onBack={() => setPage("home")}
          currentUser={callerUser}
        />
      );
    }
    switch (page) {
      case "home":
        return (
          <HomePage
            onOpenRoom={(room) => setPage({ type: "room", room })}
            currentUser={callerUser}
          />
        );
      case "inbox":
        return <InboxPage currentUser={callerUser} />;
      case "profile":
        return (
          <ProfilePage
            currentUser={callerUser}
            onNavigate={(p) => setPage(p as Page)}
          />
        );
      case "admin":
        return <AdminPanel onBack={() => setPage("profile")} />;
      case "host":
        return (
          <HostDashboard
            currentUser={callerUser}
            onBack={() => setPage("profile")}
          />
        );
      case "agency":
        return <AgencyDashboard onBack={() => setPage("profile")} />;
      default:
        return (
          <HomePage
            onOpenRoom={(room) => setPage({ type: "room", room })}
            currentUser={callerUser}
          />
        );
    }
  };

  const showBottomNav =
    typeof page === "string" &&
    (page === "home" || page === "inbox" || page === "profile");

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 max-w-[480px] w-full mx-auto relative">
        {renderPage()}
        {showBottomNav && (
          <BottomNav
            active={navPage as "home" | "inbox" | "profile"}
            onChange={(p) => setPage(p as Page)}
          />
        )}
      </div>
      <Toaster />
    </div>
  );
}
