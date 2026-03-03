import { Button } from "@/components/ui/button";
import { ArrowLeft, Gift, TrendingUp, Users } from "lucide-react";
import { motion } from "motion/react";
import type { User } from "../backend.d";
import AvatarDisplay from "../components/AvatarDisplay";
import {
  useBeanBalance,
  useDiamondBalance,
  useGiftTransactions,
  useListRooms,
} from "../hooks/useQueries";

interface HostDashboardProps {
  currentUser: User;
  onBack: () => void;
}

export default function HostDashboard({
  currentUser,
  onBack,
}: HostDashboardProps) {
  const { data: rooms = [] } = useListRooms();
  const { data: giftTransactions = [] } = useGiftTransactions();
  const { data: beans = BigInt(0) } = useBeanBalance();
  const { data: _diamonds = BigInt(0) } = useDiamondBalance();

  const myRooms = rooms.filter(
    (r) => r.owner.toString() === currentUser.id.toString(),
  );

  const giftsReceived = giftTransactions.filter(
    (g) => g.receiver.toString() === currentUser.id.toString(),
  );

  const totalDiamondsReceived = giftsReceived.reduce(
    (sum, g) => sum + Number(g.diamondCost),
    0,
  );

  const GIFT_EMOJIS: Record<string, string> = {
    rose: "🌹",
    heart: "❤️",
    crown: "👑",
    ring: "💍",
    supercar: "🚗",
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-sm border-b border-border px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-muted flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-400" />
            <h1 className="font-display font-bold text-xl">Host Dashboard</h1>
          </div>
        </div>
      </header>

      <main className="p-4 space-y-4">
        {/* Host profile mini */}
        <div className="bg-card rounded-2xl p-4 flex items-center gap-4 card-glow">
          <AvatarDisplay
            displayName={currentUser.displayName}
            avatarUrl={currentUser.avatarUrl}
            size="lg"
          />
          <div>
            <h2 className="font-display font-bold text-lg">
              {currentUser.displayName}
            </h2>
            <p className="text-muted-foreground font-body text-sm">Host</p>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 gap-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-2xl p-4 border border-green-500/20 text-center"
          >
            <div className="text-2xl mb-1">🫘</div>
            <div className="font-display font-black text-3xl text-green-300">
              {Number(beans).toLocaleString()}
            </div>
            <div className="text-xs text-muted-foreground font-body">
              Beans Earned
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="bg-card rounded-2xl p-4 border border-blue-500/20 text-center"
          >
            <div className="text-2xl mb-1">💎</div>
            <div className="font-display font-black text-3xl text-blue-300">
              {totalDiamondsReceived.toLocaleString()}
            </div>
            <div className="text-xs text-muted-foreground font-body">
              Diamonds Received
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-2xl p-4 border border-purple-500/20 text-center"
          >
            <div className="text-2xl mb-1">🏠</div>
            <div className="font-display font-black text-3xl text-purple-300">
              {myRooms.length}
            </div>
            <div className="text-xs text-muted-foreground font-body">
              Rooms Created
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-card rounded-2xl p-4 border border-pink-500/20 text-center"
          >
            <div className="text-2xl mb-1">🎁</div>
            <div className="font-display font-black text-3xl text-pink-300">
              {giftsReceived.length}
            </div>
            <div className="text-xs text-muted-foreground font-body">
              Gifts Received
            </div>
          </motion.div>
        </div>

        {/* My Rooms */}
        {myRooms.length > 0 && (
          <div>
            <h3 className="font-display font-bold text-base mb-3 flex items-center gap-2">
              <Users className="w-4 h-4" /> My Rooms
            </h3>
            <div className="space-y-2">
              {myRooms.map((room, idx) => (
                <div
                  key={room.id.toString()}
                  data-ocid={`host.room.item.${idx + 1}`}
                  className="bg-card rounded-xl p-3 border border-border flex items-center gap-3"
                >
                  <div className="text-2xl">
                    {room.roomType === "voice"
                      ? "🎙"
                      : room.roomType === "watchParty"
                        ? "🎬"
                        : room.roomType === "games"
                          ? "🎮"
                          : "💬"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-body font-semibold text-sm truncate">
                      {room.name}
                    </p>
                    <p className="text-xs text-muted-foreground font-body">
                      {room.roomType}
                    </p>
                  </div>
                  {room.isPrivate && (
                    <span className="text-xs text-yellow-400 font-body">
                      🔒
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent gifts received */}
        {giftsReceived.length > 0 && (
          <div>
            <h3 className="font-display font-bold text-base mb-3 flex items-center gap-2">
              <Gift className="w-4 h-4" /> Recent Gifts
            </h3>
            <div className="space-y-2">
              {giftsReceived.slice(0, 10).map((gift, idx) => (
                <div
                  key={`${gift.sender.toString()}-${gift.timestamp.toString()}`}
                  data-ocid={`host.gift.item.${idx + 1}`}
                  className="bg-card rounded-xl p-3 border border-border flex items-center gap-3"
                >
                  <div className="text-2xl">
                    {GIFT_EMOJIS[gift.giftType] ?? "🎁"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-body font-semibold text-sm capitalize">
                      {gift.giftType}
                    </p>
                    <p className="text-xs text-muted-foreground font-body">
                      from {gift.sender.toString().slice(0, 8)}...
                    </p>
                  </div>
                  <div className="text-blue-300 font-display font-bold text-sm">
                    +💎{gift.diamondCost.toString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {giftsReceived.length === 0 && myRooms.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <div className="text-5xl mb-3">🎭</div>
            <p className="font-display text-lg font-bold">Get Started!</p>
            <p className="font-body text-sm mt-1">
              Create rooms and go live to earn gifts
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
