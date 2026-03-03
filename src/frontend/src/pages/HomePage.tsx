import { Badge } from "@/components/ui/badge";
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
import { Switch } from "@/components/ui/switch";
import type { Principal } from "@icp-sdk/core/principal";
import { Bell, Film, Gamepad2, Loader2, Mic, Plus, Users } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Room, User } from "../backend.d";
import RechargeModal from "../components/RechargeModal";
import {
  Role,
  useCallerRole,
  useCreateRoom,
  useDiamondBalance,
  useListRooms,
} from "../hooks/useQueries";

const ROOM_TYPE_CONFIG: Record<
  string,
  { icon: React.ReactNode; label: string; color: string }
> = {
  voice: {
    icon: <Mic className="w-3 h-3" />,
    label: "Voice",
    color: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  },
  watchParty: {
    icon: <Film className="w-3 h-3" />,
    label: "Watch Party",
    color: "bg-red-500/20 text-red-300 border-red-500/30",
  },
  games: {
    icon: <Gamepad2 className="w-3 h-3" />,
    label: "Games",
    color: "bg-green-500/20 text-green-300 border-green-500/30",
  },
  general: {
    icon: <Users className="w-3 h-3" />,
    label: "General",
    color: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  },
};

const FAKE_PRINCIPAL = {} as Principal;

const SAMPLE_ROOMS: Room[] = [
  {
    id: BigInt(1),
    name: "Bollywood Night 🎵",
    description: "Live music and chat with fun people",
    isPrivate: false,
    roomType: "voice",
    owner: FAKE_PRINCIPAL,
  },
  {
    id: BigInt(2),
    name: "Movie Marathon 🎬",
    description: "Watch the latest releases together",
    isPrivate: false,
    roomType: "watchParty",
    owner: FAKE_PRINCIPAL,
  },
  {
    id: BigInt(3),
    name: "Game Zone 🎮",
    description: "Play Ludo, Snake, and more!",
    isPrivate: false,
    roomType: "games",
    owner: FAKE_PRINCIPAL,
  },
];

interface HomePageProps {
  onOpenRoom: (room: Room) => void;
  currentUser: User;
}

export default function HomePage({ onOpenRoom, currentUser }: HomePageProps) {
  const { data: rooms = [], isLoading } = useListRooms();
  const { data: role } = useCallerRole();
  const { data: diamonds = BigInt(0) } = useDiamondBalance();
  const createRoomMutation = useCreateRoom();
  const [filter, setFilter] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [rechargeOpen, setRechargeOpen] = useState(false);
  const [newRoom, setNewRoom] = useState({
    name: "",
    description: "",
    roomType: "voice",
    isPrivate: false,
  });

  const canCreateRoom =
    role === Role.host ||
    role === Role.hostAdmin ||
    role === Role.agency ||
    role === Role.admin;

  const displayRooms = rooms.length > 0 ? rooms : SAMPLE_ROOMS;

  const filteredRooms =
    filter === "all"
      ? displayRooms
      : displayRooms.filter((r) => r.roomType === filter);

  const handleCreateRoom = async () => {
    if (!newRoom.name.trim()) {
      toast.error("Please enter a room name");
      return;
    }
    try {
      const created = await createRoomMutation.mutateAsync({
        name: newRoom.name.trim(),
        description: newRoom.description,
        isPrivate: newRoom.isPrivate,
        roomType: newRoom.roomType,
      });
      toast.success("Room created! 🎉");
      setCreateOpen(false);
      setNewRoom({
        name: "",
        description: "",
        roomType: "voice",
        isPrivate: false,
      });
      onOpenRoom(created);
    } catch {
      toast.error("Failed to create room");
    }
  };

  const handleRoomClick = (room: Room) => {
    onOpenRoom(room);
  };

  const FILTERS = [
    { id: "all", label: "All" },
    { id: "voice", label: "🎙 Voice" },
    { id: "watchParty", label: "🎬 Watch" },
    { id: "games", label: "🎮 Games" },
  ];

  return (
    <div className="min-h-screen pb-nav bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-sm border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center">
              <span className="text-white text-xs font-display font-black">
                FC
              </span>
            </div>
            <span className="font-display font-black text-xl text-gradient">
              FUN-CHAT
            </span>
          </div>
          <div className="flex items-center gap-2">
            {/* Diamond chip */}
            <button
              type="button"
              onClick={() => setRechargeOpen(true)}
              className="flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/30 rounded-full px-3 py-1.5 text-sm font-body hover:bg-blue-500/20 transition-all"
            >
              <span>💎</span>
              <span className="text-blue-300 font-semibold">
                {Number(diamonds).toLocaleString()}
              </span>
            </button>
            <button
              type="button"
              className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            >
              <Bell className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 py-4">
        {/* Greeting */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4"
        >
          <h2 className="font-display text-2xl font-bold">
            Hey {currentUser.displayName.split(" ")[0]}! 👋
          </h2>
          <p className="text-muted-foreground text-sm font-body">
            Discover rooms and start chatting
          </p>
        </motion.div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto scrollbar-thin pb-1">
          {FILTERS.map((f) => (
            <button
              type="button"
              key={f.id}
              data-ocid={`room.filter_${f.id}.tab`}
              onClick={() => setFilter(f.id)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-body font-medium transition-all flex-shrink-0 ${
                filter === f.id
                  ? "gradient-primary text-white shadow-lg"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Rooms grid */}
        {isLoading ? (
          <div data-ocid="room.loading_state" className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-2xl shimmer" />
            ))}
          </div>
        ) : filteredRooms.length === 0 ? (
          <div
            data-ocid="room.empty_state"
            className="text-center py-16 text-muted-foreground"
          >
            <div className="text-5xl mb-3">🏠</div>
            <p className="font-display text-lg font-semibold">No rooms yet</p>
            <p className="font-body text-sm mt-1">
              Be the first to create one!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredRooms.map((room, idx) => {
              const typeConfig =
                ROOM_TYPE_CONFIG[room.roomType] ?? ROOM_TYPE_CONFIG.general;
              return (
                <motion.div
                  key={room.id.toString()}
                  data-ocid={`room.item.${idx + 1}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => handleRoomClick(room)}
                  className="bg-card rounded-2xl p-4 border border-border hover:border-primary/40 transition-all cursor-pointer card-glow group"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center text-white text-xl flex-shrink-0">
                      {room.roomType === "voice"
                        ? "🎙"
                        : room.roomType === "watchParty"
                          ? "🎬"
                          : room.roomType === "games"
                            ? "🎮"
                            : "💬"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display font-bold text-base truncate">
                          {room.name}
                        </h3>
                        <Badge
                          className={`${typeConfig.color} border text-xs flex items-center gap-1`}
                          variant="outline"
                        >
                          {typeConfig.icon}
                          {typeConfig.label}
                        </Badge>
                        {room.isPrivate && (
                          <Badge
                            variant="outline"
                            className="text-xs border-yellow-500/30 text-yellow-400 bg-yellow-500/10"
                          >
                            🔒 Private
                          </Badge>
                        )}
                      </div>
                      {room.description && (
                        <p className="text-muted-foreground text-sm font-body mt-0.5 truncate">
                          {room.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground text-xs font-body flex-shrink-0">
                      <Users className="w-3.5 h-3.5" />
                      <span>Live</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>

      {/* FAB: Create Room */}
      <button
        type="button"
        data-ocid="room.create_button"
        onClick={() => {
          if (!canCreateRoom) {
            toast.error(
              "Only Hosts, Host Admins, Agencies, and Admins can create rooms",
            );
            return;
          }
          setCreateOpen(true);
        }}
        className="fixed bottom-20 right-4 w-14 h-14 gradient-primary rounded-full flex items-center justify-center text-white shadow-lg glow-purple hover:scale-110 transition-transform z-40"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Create Room Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent
          className="bg-card border-border max-w-sm mx-auto"
          data-ocid="room.create.modal"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              Create Room
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1">
              <Label className="font-body text-sm">Room Name *</Label>
              <Input
                placeholder="e.g. Late Night Vibes 🌙"
                value={newRoom.name}
                onChange={(e) =>
                  setNewRoom((r) => ({ ...r, name: e.target.value }))
                }
                className="bg-input border-border font-body"
              />
            </div>
            <div className="space-y-1">
              <Label className="font-body text-sm">Description</Label>
              <Input
                placeholder="What's this room about?"
                value={newRoom.description}
                onChange={(e) =>
                  setNewRoom((r) => ({ ...r, description: e.target.value }))
                }
                className="bg-input border-border font-body"
              />
            </div>
            <div className="space-y-1">
              <Label className="font-body text-sm">Room Type</Label>
              <Select
                value={newRoom.roomType}
                onValueChange={(v) =>
                  setNewRoom((r) => ({ ...r, roomType: v }))
                }
              >
                <SelectTrigger className="bg-input border-border font-body">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="voice">🎙 Voice Chat</SelectItem>
                  <SelectItem value="watchParty">🎬 Watch Party</SelectItem>
                  <SelectItem value="games">🎮 Games</SelectItem>
                  <SelectItem value="general">💬 General</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <Label className="font-body text-sm">Private Room</Label>
              <Switch
                checked={newRoom.isPrivate}
                onCheckedChange={(v) =>
                  setNewRoom((r) => ({ ...r, isPrivate: v }))
                }
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 border-border font-body"
                onClick={() => setCreateOpen(false)}
                data-ocid="room.create.cancel_button"
              >
                Cancel
              </Button>
              <Button
                className="flex-1 gradient-primary border-0 text-white font-display"
                onClick={handleCreateRoom}
                disabled={createRoomMutation.isPending}
                data-ocid="room.create.submit_button"
              >
                {createRoomMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                Create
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
