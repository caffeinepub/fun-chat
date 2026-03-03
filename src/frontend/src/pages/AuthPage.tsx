import { Button } from "@/components/ui/button";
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
import { Loader2, MessageCircleHeart, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useRegister } from "../hooks/useQueries";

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
];

interface AuthPageProps {
  onRegistered: () => void;
}

export default function AuthPage({ onRegistered }: AuthPageProps) {
  const { login, isLoggingIn, identity } = useInternetIdentity();
  const registerMutation = useRegister();
  const [step, setStep] = useState<"login" | "register">(
    identity ? "register" : "login",
  );
  const [form, setForm] = useState({
    username: "",
    displayName: "",
    gender: "",
    bio: "",
    avatarEmoji: "👨",
  });

  const handleLogin = () => {
    login();
  };

  const handleRegister = async () => {
    if (!form.username.trim() || !form.displayName.trim() || !form.gender) {
      toast.error("Please fill in all required fields");
      return;
    }
    try {
      await registerMutation.mutateAsync({
        username: form.username.trim(),
        displayName: form.displayName.trim(),
        gender: form.gender,
        bio: form.bio,
        avatarUrl: form.avatarEmoji,
      });
      toast.success("Welcome to FUN-CHAT! 🎉");
      onRegistered();
    } catch {
      toast.error("Registration failed. Try a different username.");
    }
  };

  // If identity just became available, move to register step
  if (identity && step === "login") {
    setStep("register");
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 rounded-full bg-secondary/10 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm relative z-10"
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mb-3 glow-purple">
            <MessageCircleHeart className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-display font-black text-gradient">
            FUN-CHAT
          </h1>
          <p className="text-muted-foreground text-sm mt-1 font-body">
            Connect. Chat. Have Fun! 🎉
          </p>
        </div>

        {step === "login" ? (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-card rounded-2xl p-6 card-glow"
          >
            <h2 className="text-xl font-display font-bold mb-2">
              Welcome Back!
            </h2>
            <p className="text-muted-foreground text-sm mb-6 font-body">
              Sign in with your Internet Identity to join the fun
            </p>
            <Button
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="w-full gradient-primary border-0 text-white font-display font-bold text-base h-12 glow-purple"
              data-ocid="auth.login_button"
            >
              {isLoggingIn ? (
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
              ) : (
                <Sparkles className="w-5 h-5 mr-2" />
              )}
              {isLoggingIn ? "Connecting..." : "Login / Sign Up"}
            </Button>
            <p className="text-muted-foreground text-xs text-center mt-4 font-body">
              No password needed — secured by Internet Identity
            </p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-card rounded-2xl p-6 card-glow space-y-4"
          >
            <h2 className="text-xl font-display font-bold">Create Profile</h2>
            <p className="text-muted-foreground text-sm font-body">
              Tell us about yourself ✨
            </p>

            {/* Avatar picker */}
            <div>
              <Label className="text-sm font-body mb-2 block">
                Choose Avatar
              </Label>
              <div className="flex gap-2 flex-wrap">
                {AVATAR_EMOJIS.map((emoji) => (
                  <button
                    type="button"
                    key={emoji}
                    onClick={() =>
                      setForm((f) => ({ ...f, avatarEmoji: emoji }))
                    }
                    className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${
                      form.avatarEmoji === emoji
                        ? "bg-primary/30 ring-2 ring-primary scale-110"
                        : "bg-muted hover:bg-muted/80"
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="username" className="font-body text-sm">
                Username <span className="text-destructive">*</span>
              </Label>
              <Input
                id="username"
                data-ocid="auth.username_input"
                placeholder="e.g. cooluser123"
                value={form.username}
                onChange={(e) =>
                  setForm((f) => ({ ...f, username: e.target.value }))
                }
                className="bg-input border-border font-body"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="displayName" className="font-body text-sm">
                Display Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="displayName"
                data-ocid="auth.displayname_input"
                placeholder="Your name shown to others"
                value={form.displayName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, displayName: e.target.value }))
                }
                className="bg-input border-border font-body"
              />
            </div>

            <div className="space-y-1">
              <Label className="font-body text-sm">
                Gender <span className="text-destructive">*</span>
              </Label>
              <Select
                value={form.gender}
                onValueChange={(v) => setForm((f) => ({ ...f, gender: v }))}
              >
                <SelectTrigger className="bg-input border-border font-body">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="bio" className="font-body text-sm">
                Bio (optional)
              </Label>
              <Textarea
                id="bio"
                placeholder="Tell others about yourself..."
                value={form.bio}
                onChange={(e) =>
                  setForm((f) => ({ ...f, bio: e.target.value }))
                }
                className="bg-input border-border font-body resize-none"
                rows={2}
              />
            </div>

            <Button
              onClick={handleRegister}
              disabled={registerMutation.isPending}
              className="w-full gradient-primary border-0 text-white font-display font-bold text-base h-12 glow-purple"
              data-ocid="auth.register_submit_button"
            >
              {registerMutation.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
              ) : (
                <Sparkles className="w-5 h-5 mr-2" />
              )}
              {registerMutation.isPending ? "Creating..." : "Join FUN-CHAT 🎉"}
            </Button>
          </motion.div>
        )}

        <p className="text-center text-muted-foreground text-xs mt-6 font-body">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </motion.div>
    </div>
  );
}
