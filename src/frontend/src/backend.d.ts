import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface PrivateMessage {
    id: bigint;
    text: string;
    sender: Principal;
    timestamp: Time;
    receiver: Principal;
}
export type Time = bigint;
export interface User {
    id: Principal;
    bio: string;
    username: string;
    displayName: string;
    diamonds: bigint;
    avatarUrl: string;
    gender: string;
    beans: bigint;
}
export interface GiftTransaction {
    diamondCost: bigint;
    sender: Principal;
    timestamp: Time;
    giftType: string;
    receiver: Principal;
}
export interface Room {
    id: bigint;
    watchPartyUrl?: string;
    owner: Principal;
    name: string;
    description: string;
    isPrivate: boolean;
    roomType: string;
}
export interface ChatMessage {
    id: bigint;
    room: bigint;
    text: string;
    sender: Principal;
    timestamp: Time;
}
export interface RechargeRequest {
    id: bigint;
    status: Variant_pending_approved_rejected;
    utrReference: string;
    user: Principal;
    amount: bigint;
}
export enum Role {
    admin = "admin",
    hostAdmin = "hostAdmin",
    host = "host",
    user = "user",
    agency = "agency"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_pending_approved_rejected {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export interface backendInterface {
    approveRecharge(requestId: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignRole(user: Principal, role: Role): Promise<void>;
    createRoom(name: string, description: string, isPrivate: boolean, roomType: string): Promise<Room>;
    getBeanBalance(): Promise<bigint>;
    getCallerUser(): Promise<User | null>;
    getCallerUserProfile(): Promise<User | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDiamondBalance(): Promise<bigint>;
    getPlatformStats(): Promise<{
        totalRechargesApproved: bigint;
        totalUsers: bigint;
    }>;
    getPrivateMessages(user: Principal): Promise<Array<PrivateMessage>>;
    getRole(user: Principal): Promise<Role | null>;
    getRoomMembers(roomId: bigint): Promise<Array<Principal>>;
    getRoomMessages(roomId: bigint): Promise<Array<ChatMessage>>;
    getUser(id: Principal): Promise<User | null>;
    getUserProfile(user: Principal): Promise<User | null>;
    isCallerAdmin(): Promise<boolean>;
    joinRoom(roomId: bigint): Promise<void>;
    leaveRoom(roomId: bigint): Promise<void>;
    listGiftTransactions(): Promise<Array<GiftTransaction>>;
    listRechargeRequests(): Promise<Array<RechargeRequest>>;
    listRooms(): Promise<Array<Room>>;
    listUsers(): Promise<Array<User>>;
    register(username: string, displayName: string, gender: string, bio: string, avatarUrl: string): Promise<void>;
    rejectRecharge(requestId: bigint): Promise<void>;
    requestRecharge(amount: bigint, utrReference: string): Promise<RechargeRequest>;
    saveCallerUserProfile(displayName: string, gender: string, bio: string, avatarUrl: string): Promise<void>;
    sendGift(receiver: Principal, giftType: string, diamondCost: bigint): Promise<void>;
    sendMessage(roomId: bigint, text: string): Promise<void>;
    sendPrivateMessage(receiver: Principal, text: string): Promise<void>;
    setWatchPartyUrl(roomId: bigint, url: string): Promise<void>;
    updateProfile(displayName: string, gender: string, bio: string, avatarUrl: string): Promise<void>;
}
