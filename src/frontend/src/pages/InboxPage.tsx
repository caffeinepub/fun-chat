import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Principal } from "@icp-sdk/core/principal";
import { ArrowLeft, Loader2, Lock, MessageCircle, Send } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { User } from "../backend.d";
import AvatarDisplay from "../components/AvatarDisplay";
import {
  useListUsers,
  usePrivateMessages,
  useSendPrivateMessage,
} from "../hooks/useQueries";

interface InboxPageProps {
  currentUser: User;
}

interface ConversationProps {
  user: User;
  currentUser: User;
  onBack: () => void;
}

function ConversationView({ user, currentUser, onBack }: ConversationProps) {
  const [text, setText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { data: messages = [] } = usePrivateMessages(user.id);
  const sendMutation = useSendPrivateMessage();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  });

  const handleSend = async () => {
    if (!text.trim()) return;
    try {
      await sendMutation.mutateAsync({ receiver: user.id, text: text.trim() });
      setText("");
    } catch {
      toast.error("Failed to send message");
    }
  };

  const formatTime = (timestamp: bigint) => {
    const ms = Number(timestamp) / 1_000_000;
    return new Date(ms).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const displayedMessages = messages.length > 0 ? messages : [];

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-sm border-b border-border px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-muted flex items-center justify-center hover:bg-muted/70"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <AvatarDisplay
            displayName={user.displayName}
            avatarUrl={user.avatarUrl}
            size="md"
          />
          <div className="flex-1 min-w-0">
            <p className="font-display font-bold truncate">
              {user.displayName}
            </p>
            <div className="flex items-center gap-1 text-xs text-muted-foreground font-body">
              <Lock className="w-2.5 h-2.5" />
              <span>Private & Encrypted</span>
            </div>
          </div>
        </div>
      </header>

      {/* Messages */}
      <ScrollArea
        className="flex-1 px-4 py-2 scrollbar-thin"
        style={{ height: "calc(100vh - 140px)" }}
      >
        {displayedMessages.length === 0 ? (
          <div
            data-ocid="inbox.chat.empty_state"
            className="flex flex-col items-center justify-center h-48 text-muted-foreground"
          >
            <MessageCircle className="w-12 h-12 mb-3 opacity-30" />
            <p className="font-display text-lg font-semibold">
              No messages yet
            </p>
            <p className="font-body text-sm mt-1">Send the first message!</p>
          </div>
        ) : (
          <div className="space-y-3 pb-2">
            {displayedMessages.map((msg) => {
              const isMe = msg.sender.toString() === currentUser.id.toString();
              return (
                <motion.div
                  key={msg.id.toString()}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-2 ${isMe ? "flex-row-reverse" : "flex-row"}`}
                >
                  <AvatarDisplay
                    displayName={
                      isMe ? currentUser.displayName : user.displayName
                    }
                    avatarUrl={isMe ? currentUser.avatarUrl : user.avatarUrl}
                    size="sm"
                  />
                  <div
                    className={`max-w-[78%] flex flex-col ${isMe ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`px-3 py-2 rounded-2xl text-sm font-body ${
                        isMe
                          ? "gradient-primary text-white rounded-tr-sm"
                          : "bg-muted rounded-tl-sm"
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
        )}
      </ScrollArea>

      {/* Input */}
      <div className="flex-shrink-0 p-3 border-t border-border flex gap-2 pb-nav">
        <Input
          data-ocid="inbox.message_input"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          className="flex-1 bg-input border-border font-body"
        />
        <Button
          data-ocid="inbox.send_button"
          onClick={handleSend}
          disabled={sendMutation.isPending || !text.trim()}
          className="gradient-primary border-0 text-white w-10 h-10 p-0 flex-shrink-0"
        >
          {sendMutation.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </Button>
      </div>
    </div>
  );
}

export default function InboxPage({ currentUser }: InboxPageProps) {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const { data: allUsers = [], isLoading } = useListUsers();

  const otherUsers = allUsers.filter(
    (u) => u.id.toString() !== currentUser.id.toString(),
  );

  if (selectedUser) {
    return (
      <ConversationView
        user={selectedUser}
        currentUser={currentUser}
        onBack={() => setSelectedUser(null)}
      />
    );
  }

  return (
    <div className="min-h-screen pb-nav bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-sm border-b border-border px-4 py-3">
        <div className="flex items-center gap-3">
          <h1 className="font-display font-bold text-xl">Inbox</h1>
          <div className="flex items-center gap-1 text-xs text-muted-foreground font-body ml-1">
            <Lock className="w-3 h-3" />
            <span>Private</span>
          </div>
        </div>
      </header>

      <main className="px-4 py-4">
        {isLoading ? (
          <div data-ocid="inbox.loading_state" className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 rounded-2xl shimmer" />
            ))}
          </div>
        ) : otherUsers.length === 0 ? (
          <div
            data-ocid="inbox.empty_state"
            className="flex flex-col items-center justify-center py-20 text-muted-foreground"
          >
            <MessageCircle className="w-16 h-16 mb-4 opacity-30" />
            <p className="font-display text-xl font-semibold">
              No conversations yet
            </p>
            <p className="font-body text-sm mt-2 text-center max-w-52">
              Join rooms and meet people to start private chats
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xs font-body text-muted-foreground mb-3">
              {otherUsers.length} users on FUN-CHAT
            </p>
            {otherUsers.map((user, idx) => (
              <ConversationListItem
                key={user.id.toString()}
                user={user}
                idx={idx + 1}
                onClick={() => setSelectedUser(user)}
                currentUser={currentUser}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function ConversationListItem({
  user,
  idx,
  onClick,
  currentUser,
}: {
  user: User;
  idx: number;
  onClick: () => void;
  currentUser: User;
}) {
  const { data: messages = [] } = usePrivateMessages(user.id);
  const lastMsg = messages[messages.length - 1];

  return (
    <motion.button
      data-ocid={`inbox.item.${idx}`}
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: idx * 0.04 }}
      onClick={onClick}
      className="w-full flex items-center gap-3 p-3 rounded-2xl bg-card hover:bg-card/80 border border-border hover:border-primary/30 transition-all text-left"
    >
      <AvatarDisplay
        displayName={user.displayName}
        avatarUrl={user.avatarUrl}
        size="md"
      />
      <div className="flex-1 min-w-0">
        <p className="font-body font-semibold text-sm">{user.displayName}</p>
        <p className="text-xs text-muted-foreground font-body truncate">
          {lastMsg
            ? lastMsg.sender.toString() === currentUser.id.toString()
              ? `You: ${lastMsg.text}`
              : lastMsg.text
            : "Tap to start chatting"}
        </p>
      </div>
      {messages.length > 0 && (
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <div className="w-2 h-2 rounded-full bg-primary" />
        </div>
      )}
    </motion.button>
  );
}
