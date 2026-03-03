import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Role } from "../backend.d";
import { useActor } from "./useActor";

export { Role };

// ─── Auth & User ───────────────────────────────────────────────────────────

export function useCallerUser() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["callerUser"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUser();
    },
    enabled: !!actor && !isFetching,
    retry: false,
  });
}

export function useRegister() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      username,
      displayName,
      gender,
      bio,
      avatarUrl,
    }: {
      username: string;
      displayName: string;
      gender: string;
      bio: string;
      avatarUrl: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.register(username, displayName, gender, bio, avatarUrl);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerUser"] });
    },
  });
}

export function useUpdateProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      displayName,
      gender,
      bio,
      avatarUrl,
    }: {
      displayName: string;
      gender: string;
      bio: string;
      avatarUrl: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateProfile(displayName, gender, bio, avatarUrl);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerUser"] });
    },
  });
}

// ─── Balances ──────────────────────────────────────────────────────────────

export function useDiamondBalance() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["diamondBalance"],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getDiamondBalance();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 10000,
  });
}

export function useBeanBalance() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["beanBalance"],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getBeanBalance();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 10000,
  });
}

// ─── Rooms ─────────────────────────────────────────────────────────────────

export function useListRooms() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["rooms"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listRooms();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 8000,
  });
}

export function useCreateRoom() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      description,
      isPrivate,
      roomType,
    }: {
      name: string;
      description: string;
      isPrivate: boolean;
      roomType: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createRoom(name, description, isPrivate, roomType);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}

export function useJoinRoom() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (roomId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.joinRoom(roomId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}

export function useLeaveRoom() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (roomId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.leaveRoom(roomId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["roomMembers"] });
    },
  });
}

export function useRoomMembers(roomId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["roomMembers", roomId?.toString()],
    queryFn: async () => {
      if (!actor || roomId === null) return [];
      return actor.getRoomMembers(roomId);
    },
    enabled: !!actor && !isFetching && roomId !== null,
    refetchInterval: 5000,
  });
}

export function useRoomMessages(roomId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["roomMessages", roomId?.toString()],
    queryFn: async () => {
      if (!actor || roomId === null) return [];
      return actor.getRoomMessages(roomId);
    },
    enabled: !!actor && !isFetching && roomId !== null,
    refetchInterval: 3000,
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      roomId,
      text,
    }: {
      roomId: bigint;
      text: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.sendMessage(roomId, text);
    },
    onSuccess: (_, { roomId }) => {
      queryClient.invalidateQueries({
        queryKey: ["roomMessages", roomId.toString()],
      });
    },
  });
}

export function useSetWatchPartyUrl() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ roomId, url }: { roomId: bigint; url: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.setWatchPartyUrl(roomId, url);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}

// ─── Gifts ─────────────────────────────────────────────────────────────────

export function useSendGift() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      receiver,
      giftType,
      diamondCost,
    }: {
      receiver: Principal;
      giftType: string;
      diamondCost: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.sendGift(receiver, giftType, diamondCost);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["diamondBalance"] });
      queryClient.invalidateQueries({ queryKey: ["beanBalance"] });
      queryClient.invalidateQueries({ queryKey: ["giftTransactions"] });
    },
  });
}

export function useGiftTransactions() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["giftTransactions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listGiftTransactions();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Private Messages ──────────────────────────────────────────────────────

export function usePrivateMessages(user: Principal | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["privateMessages", user?.toString()],
    queryFn: async () => {
      if (!actor || !user) return [];
      return actor.getPrivateMessages(user);
    },
    enabled: !!actor && !isFetching && user !== null,
    refetchInterval: 5000,
  });
}

export function useSendPrivateMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      receiver,
      text,
    }: {
      receiver: Principal;
      text: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.sendPrivateMessage(receiver, text);
    },
    onSuccess: (_, { receiver }) => {
      queryClient.invalidateQueries({
        queryKey: ["privateMessages", receiver.toString()],
      });
    },
  });
}

// ─── Users ─────────────────────────────────────────────────────────────────

export function useListUsers() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listUsers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUser(id: Principal | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["user", id?.toString()],
    queryFn: async () => {
      if (!actor || !id) return null;
      return actor.getUser(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

// ─── Roles ─────────────────────────────────────────────────────────────────

export function useGetRole(user: Principal | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["role", user?.toString()],
    queryFn: async () => {
      if (!actor || !user) return null;
      return actor.getRole(user);
    },
    enabled: !!actor && !isFetching && user !== null,
  });
}

export function useCallerRole() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["callerRole"],
    queryFn: async () => {
      if (!actor) return null;
      const user = await actor.getCallerUser();
      if (!user) return null;
      return actor.getRole(user.id);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAssignRole() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      user,
      role,
    }: {
      user: Principal;
      role: Role;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.assignRole(user, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["callerRole"] });
    },
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Recharge ──────────────────────────────────────────────────────────────

export function useRequestRecharge() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      amount,
      utrReference,
    }: {
      amount: bigint;
      utrReference: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.requestRecharge(amount, utrReference);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rechargeRequests"] });
    },
  });
}

export function useListRechargeRequests() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["rechargeRequests"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listRechargeRequests();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useApproveRecharge() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (requestId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.approveRecharge(requestId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rechargeRequests"] });
    },
  });
}

export function useRejectRecharge() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (requestId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.rejectRecharge(requestId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rechargeRequests"] });
    },
  });
}

// ─── Admin Stats ───────────────────────────────────────────────────────────

export function usePlatformStats() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["platformStats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getPlatformStats();
    },
    enabled: !!actor && !isFetching,
  });
}
