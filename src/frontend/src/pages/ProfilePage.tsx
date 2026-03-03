import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, LogOut, Settings, Shield, Users, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { User } from "../backend.d";
import AvatarDisplay from "../components/AvatarDisplay";
import RechargeModal from "../components/RechargeModal";
import RoleBadge from "../components/RoleBadge";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  Role,
  useBeanBalance,
  useCallerRole,
  useDiamondBalance,
  useUpdateProfile,
} from "../hooks/useQueries";

const AVATAR_EMOJIS = [
  "👨",
  "👩",
  "🧑",
  "👦",
  "👧",
  "🧔",
  "👱",
  "🧕",
  "👲",
  "🎭",
  "🦸",
  "🧙",
  "🧚",
  "🧜",
  "🦊",
];

interface ProfilePageProps {
  currentUser: User;
  onNavigate: (page: string) => void;
}

export default function ProfilePage({
  currentUser,
  onNavigate,
}: ProfilePageProps) {
  const { data: role } = useCallerRole();
  const { data: diamonds = BigInt(0) } = useDiamondBalance();
  const { data: beans = BigInt(0) } = useBeanBalance();
  const updateMutation = useUpdateProfile();
  const { clear } = useInternetIdentity();
  const [rechargeOpen, setRechargeOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    displayName: currentUser.displayName,
    gender: currentUser.gender,
    bio: currentUser.bio,
    avatarUrl: currentUser.avatarUrl,
  });

  const handleSaveProfile = async () => {
    try {
      await updateMutation.mutateAsync(editForm);
      toast.success("Profile updated!");
      setEditOpen(false);
    } catch {
      toast.error("Failed to update profile");
    }
  };

  const handleLogout = () => {
    clear();
  };

  return (
    <div className="min-h-screen pb-nav bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-sm border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="font-display font-bold text-xl">Profile</h1>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              data-ocid="profile.edit_button"
            >
              <Settings className="w-4.5 h-4.5" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
            >
              <LogOut className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 py-6 space-y-4">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl p-6 card-glow text-center"
        >
          <div className="flex flex-col items-center gap-3">
            <AvatarDisplay
              displayName={currentUser.displayName}
              avatarUrl={currentUser.avatarUrl}
              size="xl"
            />
            <div>
              <h2 className="font-display font-black text-2xl">
                {currentUser.displayName}
              </h2>
              <p className="text-muted-foreground font-body text-sm">
                @{currentUser.username}
              </p>
            </div>
            <RoleBadge role={role} size="md" />
            {currentUser.bio && (
              <p className="text-muted-foreground font-body text-sm text-center max-w-56">
                {currentUser.bio}
              </p>
            )}
          </div>
        </motion.div>

        {/* Balance cards */}
        <div className="grid grid-cols-2 gap-3">
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-2xl p-4 border border-blue-500/20"
          >
            <div className="text-2xl mb-1">💎</div>
            <div className="font-display font-black text-3xl text-blue-300">
              {Number(diamonds).toLocaleString()}
            </div>
            <div className="text-xs text-muted-foreground font-body">
              Diamonds
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-card rounded-2xl p-4 border border-green-500/20"
          >
            <div className="text-2xl mb-1">🫘</div>
            <div className="font-display font-black text-3xl text-green-300">
              {Number(beans).toLocaleString()}
            </div>
            <div className="text-xs text-muted-foreground font-body">Beans</div>
          </motion.div>
        </div>

        {/* Recharge button */}
        <Button
          onClick={() => setRechargeOpen(true)}
          className="w-full gradient-primary border-0 text-white font-display font-bold h-12 text-base glow-purple"
          data-ocid="profile.recharge_button"
        >
          <Zap className="w-5 h-5 mr-2" />
          Recharge Diamonds 💎
        </Button>

        {/* Diamond info */}
        <div className="bg-muted/30 rounded-xl p-3 text-xs font-body text-muted-foreground text-center space-y-0.5">
          <p>💎 100 Diamonds = ₹10</p>
          <p>🫘 4 Diamonds received = 1 Bean</p>
        </div>

        {/* Role-specific buttons */}
        {(role === Role.host || role === Role.hostAdmin) && (
          <Button
            variant="outline"
            className="w-full border-purple-500/30 text-purple-300 font-display"
            onClick={() => onNavigate("host")}
          >
            <Zap className="w-4 h-4 mr-2" />
            Host Dashboard
          </Button>
        )}
        {role === Role.agency && (
          <Button
            variant="outline"
            className="w-full border-blue-500/30 text-blue-300 font-display"
            onClick={() => onNavigate("agency")}
          >
            <Users className="w-4 h-4 mr-2" />
            Agency Dashboard
          </Button>
        )}
        {role === Role.admin && (
          <Button
            variant="outline"
            className="w-full border-red-500/30 text-red-300 font-display"
            onClick={() => onNavigate("admin")}
          >
            <Shield className="w-4 h-4 mr-2" />
            Admin Panel
          </Button>
        )}

        {/* User info */}
        <div className="bg-card rounded-xl p-4 border border-border space-y-2">
          <p className="text-xs text-muted-foreground font-body uppercase tracking-wider">
            Account Info
          </p>
          <div className="flex justify-between text-sm font-body">
            <span className="text-muted-foreground">Username</span>
            <span className="font-semibold">@{currentUser.username}</span>
          </div>
          <div className="flex justify-between text-sm font-body">
            <span className="text-muted-foreground">Gender</span>
            <span className="font-semibold">{currentUser.gender}</span>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-muted-foreground text-xs font-body pt-2">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </main>

      {/* Edit Profile Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent
          className="bg-card border-border max-w-sm"
          data-ocid="profile.edit.modal"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              Edit Profile
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* Avatar picker */}
            <div>
              <Label className="font-body text-sm mb-2 block">Avatar</Label>
              <div className="flex gap-2 flex-wrap">
                {AVATAR_EMOJIS.map((emoji) => (
                  <button
                    type="button"
                    key={emoji}
                    onClick={() =>
                      setEditForm((f) => ({ ...f, avatarUrl: emoji }))
                    }
                    className={`w-9 h-9 rounded-xl text-xl flex items-center justify-center transition-all ${
                      editForm.avatarUrl === emoji
                        ? "bg-primary/30 ring-2 ring-primary"
                        : "bg-muted hover:bg-muted/80"
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <Label className="font-body text-sm">Display Name</Label>
              <Input
                value={editForm.displayName}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, displayName: e.target.value }))
                }
                className="bg-input border-border font-body"
              />
            </div>

            <div className="space-y-1">
              <Label className="font-body text-sm">Gender</Label>
              <Select
                value={editForm.gender}
                onValueChange={(v) => setEditForm((f) => ({ ...f, gender: v }))}
              >
                <SelectTrigger className="bg-input border-border font-body">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="font-body text-sm">Bio</Label>
              <Textarea
                value={editForm.bio}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, bio: e.target.value }))
                }
                className="bg-input border-border font-body resize-none"
                rows={2}
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 border-border font-body"
                onClick={() => setEditOpen(false)}
                data-ocid="profile.edit.cancel_button"
              >
                Cancel
              </Button>
              <Button
                className="flex-1 gradient-primary border-0 text-white font-display"
                onClick={handleSaveProfile}
                disabled={updateMutation.isPending}
                data-ocid="profile.edit.save_button"
              >
                {updateMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-1" />
                ) : null}
                Save
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <RechargeModal
        open={rechargeOpen}
        onClose={() => setRechargeOpen(false)}
      />
    </div>
  );
}
