import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  BarChart3,
  Check,
  Loader2,
  Shield,
  Users,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Variant_pending_approved_rejected } from "../backend.d";
import AvatarDisplay from "../components/AvatarDisplay";
import {
  Role,
  useApproveRecharge,
  useAssignRole,
  useListRechargeRequests,
  useListUsers,
  usePlatformStats,
  useRejectRecharge,
} from "../hooks/useQueries";

interface AdminPanelProps {
  onBack: () => void;
}

export default function AdminPanel({ onBack }: AdminPanelProps) {
  const { data: requests = [], isLoading: loadingRequests } =
    useListRechargeRequests();
  const { data: users = [], isLoading: loadingUsers } = useListUsers();
  const { data: stats } = usePlatformStats();
  const approveMutation = useApproveRecharge();
  const rejectMutation = useRejectRecharge();
  const assignRoleMutation = useAssignRole();

  const pending = requests.filter(
    (r) => r.status === Variant_pending_approved_rejected.pending,
  );
  const approved = requests.filter(
    (r) => r.status === Variant_pending_approved_rejected.approved,
  );

  const handleApprove = async (requestId: bigint) => {
    try {
      await approveMutation.mutateAsync(requestId);
      toast.success("Recharge approved! ✅");
    } catch {
      toast.error("Failed to approve recharge");
    }
  };

  const handleReject = async (requestId: bigint) => {
    try {
      await rejectMutation.mutateAsync(requestId);
      toast.success("Recharge rejected");
    } catch {
      toast.error("Failed to reject recharge");
    }
  };

  const handleAssignRole = async (
    userId: import("@icp-sdk/core/principal").Principal,
    role: string,
  ) => {
    try {
      await assignRoleMutation.mutateAsync({
        user: userId,
        role: role as Role,
      });
      toast.success("Role assigned!");
    } catch {
      toast.error("Failed to assign role");
    }
  };

  const statusColors = {
    [Variant_pending_approved_rejected.pending]:
      "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    [Variant_pending_approved_rejected.approved]:
      "bg-green-500/20 text-green-400 border-green-500/30",
    [Variant_pending_approved_rejected.rejected]:
      "bg-red-500/20 text-red-400 border-red-500/30",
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
            <Shield className="w-5 h-5 text-red-400" />
            <h1 className="font-display font-bold text-xl">Admin Panel</h1>
          </div>
        </div>
      </header>

      <main className="p-4">
        <Tabs defaultValue="recharges">
          <TabsList className="bg-muted w-full mb-4">
            <TabsTrigger
              value="recharges"
              className="flex-1 font-body text-xs"
              data-ocid="admin.recharges.tab"
            >
              💰 Recharges
              {pending.length > 0 && (
                <span className="ml-1.5 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
                  {pending.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="users"
              className="flex-1 font-body text-xs"
              data-ocid="admin.users.tab"
            >
              <Users className="w-3 h-3 mr-1" /> Users
            </TabsTrigger>
            <TabsTrigger
              value="stats"
              className="flex-1 font-body text-xs"
              data-ocid="admin.stats.tab"
            >
              <BarChart3 className="w-3 h-3 mr-1" /> Stats
            </TabsTrigger>
          </TabsList>

          {/* Recharge Requests */}
          <TabsContent value="recharges" className="space-y-3">
            {loadingRequests ? (
              <div
                data-ocid="admin.recharges.loading_state"
                className="space-y-2"
              >
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 rounded-xl shimmer" />
                ))}
              </div>
            ) : requests.length === 0 ? (
              <div
                data-ocid="admin.recharges.empty_state"
                className="text-center py-12 text-muted-foreground"
              >
                <div className="text-4xl mb-2">📋</div>
                <p className="font-display">No recharge requests</p>
              </div>
            ) : (
              requests.map((req, idx) => (
                <motion.div
                  key={req.id.toString()}
                  data-ocid={`admin.recharge.item.${idx + 1}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="bg-card rounded-xl p-4 border border-border space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display font-bold text-base">
                          💎 {Number(req.amount).toLocaleString()} Diamonds
                        </span>
                        <Badge
                          className={`${statusColors[req.status]} border text-xs`}
                          variant="outline"
                        >
                          {req.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground font-body truncate">
                        User: {req.user.toString().slice(0, 16)}...
                      </p>
                      <p className="text-xs text-muted-foreground font-body">
                        UTR:{" "}
                        <span className="text-foreground font-semibold">
                          {req.utrReference}
                        </span>
                      </p>
                      <p className="text-xs text-muted-foreground font-body">
                        Amount: ₹{(Number(req.amount) / 10).toFixed(0)}
                      </p>
                    </div>
                  </div>

                  {req.status === Variant_pending_approved_rejected.pending && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(req.id)}
                        disabled={approveMutation.isPending}
                        className="flex-1 bg-green-600 hover:bg-green-700 border-0 text-white font-display"
                        data-ocid="admin.approve_button"
                      >
                        {approveMutation.isPending ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Check className="w-3 h-3 mr-1" />
                        )}
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleReject(req.id)}
                        disabled={rejectMutation.isPending}
                        className="flex-1 bg-red-600 hover:bg-red-700 border-0 text-white font-display"
                        data-ocid="admin.reject_button"
                      >
                        {rejectMutation.isPending ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <X className="w-3 h-3 mr-1" />
                        )}
                        Reject
                      </Button>
                    </div>
                  )}
                </motion.div>
              ))
            )}
          </TabsContent>

          {/* Users */}
          <TabsContent value="users" className="space-y-2">
            {loadingUsers ? (
              <div data-ocid="admin.users.loading_state" className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 rounded-xl shimmer" />
                ))}
              </div>
            ) : users.length === 0 ? (
              <div
                data-ocid="admin.users.empty_state"
                className="text-center py-12 text-muted-foreground"
              >
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-display">No users yet</p>
              </div>
            ) : (
              users.map((user, idx) => (
                <motion.div
                  key={user.id.toString()}
                  data-ocid={`admin.user.item.${idx + 1}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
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
                  <Select onValueChange={(v) => handleAssignRole(user.id, v)}>
                    <SelectTrigger className="w-28 bg-input border-border font-body text-xs h-8">
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={Role.user}>User</SelectItem>
                      <SelectItem value={Role.host}>Host</SelectItem>
                      <SelectItem value={Role.hostAdmin}>Host Admin</SelectItem>
                      <SelectItem value={Role.agency}>Agency</SelectItem>
                      <SelectItem value={Role.admin}>Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </motion.div>
              ))
            )}
          </TabsContent>

          {/* Stats */}
          <TabsContent value="stats" className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-card rounded-2xl p-4 border border-border text-center">
                <div className="text-3xl font-display font-black text-primary">
                  {stats ? Number(stats.totalUsers).toLocaleString() : "—"}
                </div>
                <div className="text-xs text-muted-foreground font-body mt-1">
                  Total Users
                </div>
              </div>
              <div className="bg-card rounded-2xl p-4 border border-border text-center">
                <div className="text-3xl font-display font-black text-green-400">
                  {stats
                    ? Number(stats.totalRechargesApproved).toLocaleString()
                    : "—"}
                </div>
                <div className="text-xs text-muted-foreground font-body mt-1">
                  Recharges Approved
                </div>
              </div>
              <div className="bg-card rounded-2xl p-4 border border-border text-center">
                <div className="text-3xl font-display font-black text-yellow-400">
                  {pending.length}
                </div>
                <div className="text-xs text-muted-foreground font-body mt-1">
                  Pending Recharges
                </div>
              </div>
              <div className="bg-card rounded-2xl p-4 border border-border text-center">
                <div className="text-3xl font-display font-black text-blue-400">
                  {approved.length}
                </div>
                <div className="text-xs text-muted-foreground font-body mt-1">
                  Approved Today
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
