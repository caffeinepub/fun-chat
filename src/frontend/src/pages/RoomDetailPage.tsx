import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Principal } from "@icp-sdk/core/principal";
import {
  ArrowLeft,
  ExternalLink,
  Film,
  Gamepad2,
  Gift,
  Loader2,
  Mic,
  MicOff,
  Send,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Room, User } from "../backend.d";
import AvatarDisplay from "../components/AvatarDisplay";
import GreedyDice from "../components/games/GreedyDice";
import LudoGame from "../components/games/LudoGame";
import SnakeGame from "../components/games/SnakeGame";
import {
  Role,
  useCallerRole,
  useGetUser,
  useRoomMembers,
  useRoomMessages,
  useSendGift,
  useSendMessage,
  useSetWatchPartyUrl,
} from "../hooks/useQueries";

const GIFTS = [
  {
    id: "rose",
    emoji: "🌹",
    name: "Rose",
    cost: BigInt(10),
    ocid: "gift.rose_button",
  },
  {
    id: "heart",
    emoji: "❤️",
    name: "Heart",
    cost: BigInt(25),
    ocid: "gift.heart_button",
  },
  {
    id: "crown",
    emoji: "👑",
    name: "Crown",
    cost: BigInt(100),
    ocid: "gift.crown_button",
  },
  {
    id: "ring",
    emoji: "💍",
    name: "Ring",
    cost: BigInt(250),
    ocid: "gift.ring_button",
  },
  {
    id: "supercar",
    emoji: "🚗",
    name: "Supercar",
    cost: BigInt(1000),
    ocid: "gift.supercar_button",
  },
];

type GameType = "snake" | "ludo" | "greedy" | null;

interface GiftAnimation {
  emoji: string;
  id: string;
}

interface MemberCardProps {
  principal: Principal;
  isCurrentUser?: boolean;
  onSendGift?: (principal: Principal) => void;
}

function MemberCard({ principal, isCurrentUser, onSendGift }: MemberCardProps) {
  const { data: user } = useGetUser(principal);
  const displayName =
    user?.displayName ?? `${principal.toString().slice(0, 8)}...`;

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-all">
      <AvatarDisplay
        displayName={displayName}
        avatarUrl={user?.avatarUrl}
        size="md"
        speaking={Math.random() > 0.7}
      />
      <div className="flex-1 min-w-0">
        <p className="font-body font-semibold text-sm truncate">
          {displayName}
        </p>
        {isCurrentUser && <p className="text-xs text-primary font-body">You</p>}
      </div>
      {!isCurrentUser && onSendGift && (
        <button
          type="button"
          onClick={() => onSendGift(principal)}
          className="text-pink-400 hover:text-pink-300 transition-colors"
        >
          <Gift className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

interface RoomDetailPageProps {
  room: Room;
  onBack: () => void;
  currentUser: User;
}

export default function RoomDetailPage({
  room,
  onBack,
  currentUser,
}: RoomDetailPageProps) {
  const [micOn, setMicOn] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [watchUrl, setWatchUrl] = useState(room.watchPartyUrl ?? "");
  const [editingWatchUrl, setEditingWatchUrl] = useState(false);
  const [game, setGame] = useState<GameType>(null);
  const [giftAnimations, setGiftAnimations] = useState<GiftAnimation[]>([]);
  const [giftTarget, setGiftTarget] = useState<Principal | null>(null);
  const [giftDialogOpen, setGiftDialogOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: messages = [] } = useRoomMessages(room.id);
  const { data: members = [] } = useRoomMembers(room.id);
  const { data: role } = useCallerRole();
  const sendMessageMutation = useSendMessage();
  const sendGiftMutation = useSendGift();
  const setWatchPartyUrlMutation = useSetWatchPartyUrl();

  const isHost =
    role === Role.host || role === Role.hostAdmin || role === Role.admin;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  });

  const handleSendMessage = async () => {
    if (!messageText.trim()) return;
    try {
      await sendMessageMutation.mutateAsync({
        roomId: room.id,
        text: messageText.trim(),
      });
      setMessageText("");
    } catch {
      toast.error("Failed to send message");
    }
  };

  const handleSendGift = async (gift: (typeof GIFTS)[0]) => {
    if (!giftTarget) return;
    try {
      await sendGiftMutation.mutateAsync({
        receiver: giftTarget,
        giftType: gift.id,
        diamondCost: gift.cost,
      });
      // Show gift animation
      const animId = `${Date.now()}-${Math.random()}`;
      setGiftAnimations((prev) => [...prev, { emoji: gift.emoji, id: animId }]);
      setTimeout(() => {
        setGiftAnimations((prev) => prev.filter((a) => a.id !== animId));
      }, 1600);
      toast.success(`Sent ${gift.emoji} ${gift.name} for 💎${gift.cost}!`);
      setGiftDialogOpen(false);
      setGiftTarget(null);
    } catch {
      toast.error("Not enough diamonds or failed to send gift");
    }
  };

  const handleSetWatchUrl = async () => {
    try {
      await setWatchPartyUrlMutation.mutateAsync({
        roomId: room.id,
        url: watchUrl,
      });
      toast.success("Watch party URL updated!");
      setEditingWatchUrl(false);
    } catch {
      toast.error("Failed to update watch party URL");
    }
  };

  const formatTime = (timestamp: bigint) => {
    const ms = Number(timestamp) / 1_000_000;
    return new Date(ms).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getYoutubeEmbed = (url: string) => {
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
    if (match) {
      return `https://www.youtube.com/embed/${match[1]}`;
    }
    return url;
  };

  const displayedMessages =
    messages.length > 0
      ? messages
      : [
          {
            id: BigInt(1),
            room: room.id,
            text: `Welcome to ${room.name}! 🎉`,
            sender: currentUser.id,
            timestamp: BigInt(Date.now() * 1_000_000),
          },
          {
            id: BigInt(2),
            room: room.id,
            text: "Hey everyone! Excited to be here 🔥",
            sender: currentUser.id,
            timestamp: BigInt((Date.now() - 30000) * 1_000_000),
          },
        ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Gift animations */}
      {giftAnimations.map((anim) => (
        <div
          key={anim.id}
          className="gift-anim"
          style={{
            left: `${30 + Math.random() * 40}%`,
            top: "60%",
          }}
        >
          {anim.emoji}
        </div>
      ))}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-sm border-b border-border px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-muted flex items-center justify-center hover:bg-muted/70 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="font-display font-bold text-lg truncate">
              {room.name}
            </h1>
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-body">
              <Users className="w-3 h-3" />
              <span>{members.length} members</span>
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-400">Live</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMicOn((v) => !v)}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              micOn
                ? "bg-primary glow-purple"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {micOn ? (
              <Mic className="w-5 h-5 text-white" />
            ) : (
              <MicOff className="w-5 h-5" />
            )}
          </button>
        </div>
      </header>

      {/* Voice chat avatars */}
      <div className="bg-card/50 border-b border-border p-4">
        <div className="flex gap-4 justify-center flex-wrap">
          {members.slice(0, 6).map((m, i) => (
            <VoiceMember
              key={m.toString()}
              principal={m}
              isActive={micOn && i === 0}
            />
          ))}
          {members.length === 0 && (
            <div className="flex gap-4">
              {[currentUser].map((u) => (
                <div
                  key={u.id.toString()}
                  className="flex flex-col items-center gap-1"
                >
                  <AvatarDisplay
                    displayName={u.displayName}
                    avatarUrl={u.avatarUrl}
                    size="lg"
                    speaking={micOn}
                  />
                  <span className="text-xs font-body text-muted-foreground truncate max-w-16">
                    {u.displayName}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Tabs defaultValue="chat" className="flex-1 flex flex-col">
          <TabsList className="flex-shrink-0 bg-card border-b border-border rounded-none justify-start px-4 h-10 gap-0">
            {[
              { value: "chat", label: "Chat", icon: "💬" },
              { value: "members", label: "Members", icon: "👥" },
              { value: "gifts", label: "Gifts", icon: "🎁" },
              { value: "games", label: "Games", icon: "🎮" },
              { value: "watch", label: "Watch", icon: "🎬" },
            ].map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="text-xs font-body px-3 h-10 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent"
                data-ocid={`room.${tab.value}.tab`}
              >
                {tab.icon} {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Chat Tab */}
          <TabsContent
            value="chat"
            className="flex-1 flex flex-col mt-0 overflow-hidden"
          >
            <ScrollArea
              className="flex-1 px-4 py-2 scrollbar-thin"
              style={{ height: "calc(100vh - 340px)" }}
            >
              <div className="space-y-3 pb-2">
                {displayedMessages.map((msg) => {
                  const isMe =
                    msg.sender.toString() === currentUser.id.toString();
                  return (
                    <motion.div
                      key={msg.id.toString()}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex gap-2 ${isMe ? "flex-row-reverse" : "flex-row"}`}
                    >
                      <AvatarDisplay
                        displayName={isMe ? currentUser.displayName : "User"}
                        avatarUrl={isMe ? currentUser.avatarUrl : undefined}
                        size="sm"
                      />
                      <div
                        className={`max-w-[75%] ${isMe ? "items-end" : "items-start"} flex flex-col`}
                      >
                        <div
                          className={`px-3 py-2 rounded-2xl text-sm font-body ${
                            isMe
                              ? "gradient-primary text-white rounded-tr-sm"
                              : "bg-muted text-foreground rounded-tl-sm"
                          }`}
                        >
                          {msg.text}
                        </div>
                        <span className="text-xs text-muted-foreground mt-0.5 px-1 font-body">
                          {formatTime(msg.timestamp)}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>
            <div className="flex-shrink-0 p-3 border-t border-border flex gap-2">
              <Input
                data-ocid="room.chat_input"
                placeholder="Type a message..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                className="flex-1 bg-input border-border font-body"
              />
              <Button
                data-ocid="room.chat_send_button"
                onClick={handleSendMessage}
                disabled={sendMessageMutation.isPending || !messageText.trim()}
                className="gradient-primary border-0 text-white w-10 h-10 p-0 flex-shrink-0"
              >
                {sendMessageMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
          </TabsContent>

          {/* Members Tab */}
          <TabsContent
            value="members"
            className="mt-0 p-4 overflow-auto"
            style={{ height: "calc(100vh - 300px)" }}
          >
            <div className="space-y-2">
              {members.length === 0 ? (
                <div
                  data-ocid="room.members.empty_state"
                  className="text-center py-8 text-muted-foreground"
                >
                  <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  <p className="font-body">No members yet</p>
                </div>
              ) : (
                members.map((m, idx) => (
                  <div
                    key={m.toString()}
                    data-ocid={`room.member.item.${idx + 1}`}
                  >
                    <MemberCard
                      principal={m}
                      isCurrentUser={m.toString() === currentUser.id.toString()}
                      onSendGift={(p) => {
                        setGiftTarget(p);
                        setGiftDialogOpen(true);
                      }}
                    />
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          {/* Gifts Tab */}
          <TabsContent
            value="gifts"
            className="mt-0 p-4 overflow-auto"
            style={{ height: "calc(100vh - 300px)" }}
          >
            <div className="space-y-4">
              <p className="text-xs text-muted-foreground font-body text-center">
                💎 4 diamonds received = 1 🫘 Bean for the receiver
              </p>
              {/* Pick recipient */}
              <div>
                <p className="text-sm font-body font-semibold mb-2">Send to:</p>
                <div className="flex gap-2 overflow-x-auto scrollbar-thin pb-1">
                  {members
                    .filter((m) => m.toString() !== currentUser.id.toString())
                    .map((m) => (
                      <button
                        type="button"
                        key={m.toString()}
                        onClick={() =>
                          setGiftTarget(
                            giftTarget?.toString() === m.toString() ? null : m,
                          )
                        }
                        className={`flex-shrink-0 p-2 rounded-xl border transition-all ${
                          giftTarget?.toString() === m.toString()
                            ? "border-primary bg-primary/10 glow-purple"
                            : "border-border bg-muted/30"
                        }`}
                      >
                        <GiftMember principal={m} />
                      </button>
                    ))}
                  {members.filter(
                    (m) => m.toString() !== currentUser.id.toString(),
                  ).length === 0 && (
                    <p className="text-sm text-muted-foreground font-body">
                      No other members to gift
                    </p>
                  )}
                </div>
              </div>

              {/* Gift catalog */}
              <div>
                <p className="text-sm font-body font-semibold mb-2">
                  Choose Gift:
                </p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {GIFTS.map((gift) => (
                    <button
                      type="button"
                      key={gift.id}
                      data-ocid={gift.ocid}
                      onClick={() => {
                        if (!giftTarget) {
                          toast.error("Please select a recipient first");
                          return;
                        }
                        handleSendGift(gift);
                      }}
                      disabled={sendGiftMutation.isPending}
                      className="flex flex-col items-center gap-1 p-3 rounded-xl border border-border bg-muted/30 hover:border-primary/60 hover:bg-primary/10 transition-all active:scale-95"
                    >
                      <span className="text-3xl">{gift.emoji}</span>
                      <span className="text-xs font-body text-muted-foreground">
                        {gift.name}
                      </span>
                      <span className="text-xs font-display font-bold text-blue-300">
                        💎{gift.cost.toString()}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Games Tab */}
          <TabsContent value="games" className="mt-0 p-4">
            <p className="text-sm font-body text-muted-foreground mb-4">
              Choose a game to play!
            </p>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                data-ocid="game.snake_button"
                onClick={() => setGame("snake")}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-border bg-card hover:border-primary/50 hover:bg-primary/5 transition-all active:scale-95"
              >
                <span className="text-4xl">🐍</span>
                <span className="font-display font-bold text-sm">Snake</span>
              </button>
              <button
                type="button"
                data-ocid="game.ludo_button"
                onClick={() => setGame("ludo")}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-border bg-card hover:border-primary/50 hover:bg-primary/5 transition-all active:scale-95"
              >
                <span className="text-4xl">🎯</span>
                <span className="font-display font-bold text-sm">Ludo</span>
              </button>
              <button
                type="button"
                data-ocid="game.greedy_button"
                onClick={() => setGame("greedy")}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-border bg-card hover:border-primary/50 hover:bg-primary/5 transition-all active:scale-95"
              >
                <span className="text-4xl">🎲</span>
                <span className="font-display font-bold text-sm">Greedy</span>
              </button>
            </div>
          </TabsContent>

          {/* Watch Party Tab */}
          <TabsContent value="watch" className="mt-0 p-4 space-y-4">
            {isHost && (
              <div className="space-y-2">
                <p className="text-sm font-body text-muted-foreground">
                  Set a YouTube or video URL:
                </p>
                {editingWatchUrl ? (
                  <div className="flex gap-2">
                    <Input
                      value={watchUrl}
                      onChange={(e) => setWatchUrl(e.target.value)}
                      placeholder="https://youtube.com/watch?v=..."
                      className="bg-input border-border font-body text-sm flex-1"
                    />
                    <Button
                      onClick={handleSetWatchUrl}
                      disabled={setWatchPartyUrlMutation.isPending}
                      className="gradient-primary border-0 text-white font-display"
                    >
                      {setWatchPartyUrlMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        "Set"
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setEditingWatchUrl(false)}
                      className="border-border"
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    onClick={() => setEditingWatchUrl(true)}
                    variant="outline"
                    className="border-border font-body"
                  >
                    <Film className="w-4 h-4 mr-2" />
                    {room.watchPartyUrl ? "Change Video" : "Add Video"}
                  </Button>
                )}
              </div>
            )}

            {room.watchPartyUrl || watchUrl ? (
              <div className="aspect-video rounded-xl overflow-hidden border border-border">
                <iframe
                  title="Watch Party Video"
                  src={getYoutubeEmbed(room.watchPartyUrl ?? watchUrl)}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="aspect-video rounded-xl border border-dashed border-border flex flex-col items-center justify-center text-muted-foreground">
                <Film className="w-12 h-12 mb-3 opacity-40" />
                <p className="font-display text-lg">No video yet</p>
                {isHost && (
                  <p className="text-sm font-body mt-1">
                    Set a YouTube URL above
                  </p>
                )}
              </div>
            )}

            {room.watchPartyUrl && (
              <a
                href={room.watchPartyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-primary hover:underline font-body"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open in new tab
              </a>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Game Modal */}
      <AnimatePresence>
        {game && (
          <Dialog open={!!game} onOpenChange={() => setGame(null)}>
            <DialogContent
              className="bg-card border-border max-w-md p-0 overflow-auto max-h-[90vh]"
              data-ocid="game.modal"
            >
              <DialogHeader className="p-4 pb-0">
                <div className="flex items-center justify-between">
                  <DialogTitle className="font-display text-lg">
                    {game === "snake"
                      ? "🐍 Snake"
                      : game === "ludo"
                        ? "🎯 Ludo"
                        : "🎲 Greedy Dice"}
                  </DialogTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setGame(null)}
                    className="text-muted-foreground"
                    data-ocid="game.close_button"
                  >
                    ✕
                  </Button>
                </div>
              </DialogHeader>
              {game === "snake" && <SnakeGame />}
              {game === "ludo" && <LudoGame />}
              {game === "greedy" && <GreedyDice />}
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>

      {/* Gift Dialog */}
      <Dialog open={giftDialogOpen} onOpenChange={setGiftDialogOpen}>
        <DialogContent
          className="bg-card border-border max-w-sm"
          data-ocid="gift.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">Send a Gift 🎁</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-3 gap-3">
            {GIFTS.map((gift) => (
              <button
                type="button"
                key={gift.id}
                data-ocid={gift.ocid}
                onClick={() => handleSendGift(gift)}
                disabled={sendGiftMutation.isPending}
                className="flex flex-col items-center gap-1 p-4 rounded-xl border border-border bg-muted/30 hover:border-primary/60 hover:bg-primary/10 transition-all"
              >
                <span className="text-3xl">{gift.emoji}</span>
                <span className="text-xs font-body">{gift.name}</span>
                <span className="text-xs font-display font-bold text-blue-300">
                  💎{gift.cost.toString()}
                </span>
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground font-body text-center">
            4 💎 received = 1 🫘 Bean for the receiver
          </p>
        </DialogContent>
      </Dialog>

      <Gamepad2 className="hidden" />
    </div>
  );
}

function VoiceMember({
  principal,
  isActive,
}: { principal: Principal; isActive: boolean }) {
  const { data: user } = useGetUser(principal);
  const name = user?.displayName ?? principal.toString().slice(0, 6);
  return (
    <div className="flex flex-col items-center gap-1">
      <AvatarDisplay
        displayName={name}
        avatarUrl={user?.avatarUrl}
        size="lg"
        speaking={isActive}
      />
      <span className="text-xs font-body text-muted-foreground truncate max-w-16">
        {name}
      </span>
    </div>
  );
}

function GiftMember({ principal }: { principal: Principal }) {
  const { data: user } = useGetUser(principal);
  const name = user?.displayName ?? principal.toString().slice(0, 6);
  return (
    <div className="flex flex-col items-center gap-1">
      <AvatarDisplay displayName={name} avatarUrl={user?.avatarUrl} size="sm" />
      <span className="text-xs font-body text-muted-foreground max-w-12 truncate">
        {name}
      </span>
    </div>
  );
}
