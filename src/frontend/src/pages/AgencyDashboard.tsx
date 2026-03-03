import { ArrowLeft, TrendingUp, Users } from "lucide-react";
import { motion } from "motion/react";
import type { User } from "../backend.d";
import AvatarDisplay from "../components/AvatarDisplay";
import RoleBadge from "../components/RoleBadge";
import {
  Role,
  useGetRole,
  useGiftTransactions,
  useListUsers,
} from "../hooks/useQueries";

interface AgencyDashboardProps {
  onBack: () => void;
}

function HostRow({ user, idx }: { user: User; idx: number }) {
  const { data: role } = useGetRole(user.id);
  const isHost = role === Role.host || role === Role.hostAdmin;
  if (!isHost) return null;

  return (
    <motion.div
      data-ocid={`agency.host.item.${idx + 1}`}
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: idx * 0.05 }}
      className="bg-card rounded-xl p-3 border border-border flex items-center gap-3"
    >
      <AvatarDisplay
        displayName={user.displayName}
        avatarUrl={user.avatarUrl}
        size="md"
      />
      <div className="flex-1 min-w-0">
        <p className="font-body font-semibold text-sm truncate">
          {user.displayName}
        </p>
        <p className="text-xs text-muted-foreground font-body">
          @{user.username}
        </p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <RoleBadge role={role} size="sm" />
        <p className="text-xs text-blue-300 font-body">
          💎 {Number(user.diamonds).toLocaleString()}
        </p>
      </div>
    </motion.div>
  );
}

export default function AgencyDashboard({ onBack }: AgencyDashboardProps) {
  const { data: allUsers = [], isLoading } = useListUsers();
  const { data: giftTransactions = [] } = useGiftTransactions();

  const totalGifts = giftTransactions.length;
  const totalDiamonds = giftTransactions.reduce(
    (sum, g) => sum + Number(g.diamondCost),
    0,
  );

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
            <TrendingUp className="w-5 h-5 text-blue-400" />
            <h1 className="font-display font-bold text-xl">Agency Dashboard</h1>
          </div>
        </div>
      </header>

      <main className="p-4 space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-card rounded-2xl p-4 border border-blue-500/20 text-center">
            <div className="text-2xl mb-1">👥</div>
            <div className="font-display font-black text-3xl text-blue-300">
              {allUsers.length}
            </div>
            <div className="text-xs text-muted-foreground font-body">
              Total Users
            </div>
          </div>
          <div className="bg-card rounded-2xl p-4 border border-pink-500/20 text-center">
            <div className="text-2xl mb-1">🎁</div>
            <div className="font-display font-black text-3xl text-pink-300">
              {totalGifts}
            </div>
            <div className="text-xs text-muted-foreground font-body">
              Total Gifts
            </div>
          </div>
          <div className="bg-card rounded-2xl p-4 border border-purple-500/20 text-center col-span-2">
            <div className="text-2xl mb-1">💎</div>
            <div className="font-display font-black text-3xl text-purple-300">
              {totalDiamonds.toLocaleString()}
            </div>
            <div className="text-xs text-muted-foreground font-body">
              Total Diamonds Gifted
            </div>
          </div>
        </div>

        {/* Host list */}
        <div>
          <h3 className="font-display font-bold text-base mb-3 flex items-center gap-2">
            <Users className="w-4 h-4" /> Hosts in Platform
          </h3>

          {isLoading ? (
            <div data-ocid="agency.hosts.loading_state" className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-xl shimmer" />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {allUsers.map((user, idx) => (
                <HostRow key={user.id.toString()} user={user} idx={idx} />
              ))}
              {allUsers.length === 0 && (
                <div
                  data-ocid="agency.hosts.empty_state"
                  className="text-center py-8 text-muted-foreground"
                >
                  <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="font-display">No hosts yet</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* All users */}
        <div>
          <h3 className="font-display font-bold text-base mb-3">All Users</h3>
          <div className="space-y-2">
            {allUsers.map((user, idx) => (
              <motion.div
                key={user.id.toString()}
                data-ocid={`agency.user.item.${idx + 1}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className="bg-card rounded-xl p-3 border border-border flex items-center gap-3"
              >
                <AvatarDisplay
                  displayName={user.displayName}
                  avatarUrl={user.avatarUrl}
                  size="sm"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-body font-semibold text-sm truncate">
                    {user.displayName}
                  </p>
                  <p className="text-xs text-muted-foreground font-body">
                    @{user.username}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-blue-300 font-body">
                    💎 {Number(user.diamonds).toLocaleString()}
                  </p>
                  <p className="text-xs text-green-300 font-body">
                    🫘 {Number(user.beans).toLocaleString()}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
