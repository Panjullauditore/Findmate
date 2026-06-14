"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePusherChat } from "@/hooks/use-pusher";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, User as UserIcon, MessageSquare, Smile, Trash2, Paperclip, ArrowLeft } from "lucide-react";
import EmojiPicker from "emoji-picker-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "sonner";
import { usePresenceStore } from "@/store/presenceStore";
import { formatDateLabel, getDateKey } from "@/lib/date-utils";
import { uploadFiles } from "@/utils/uploadthing";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

interface User {
  id: string;
  username: string;
  image?: string;
  isOnline: boolean;
  role?: string;
}

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  isDeleted?: boolean;
  createdAt: string;
}

function AdminInboxContent() {
  const searchParams = useSearchParams();
  const userIdQuery = searchParams.get("user");
  const { data: session } = useSession();
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [showChatOnMobile, setShowChatOnMobile] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const onlineUsers = usePresenceStore((s) => s.onlineUsers);
  const queryClient = useQueryClient();

  // Mark messages as read when selecting a user
  const markAsRead = async (userId: string) => {
    try {
      await fetch("/api/admin/inbox/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senderId: userId }),
      });
      // Refresh the badge count instantly
      queryClient.invalidateQueries({ queryKey: ["admin-inbox-count"] });
    } catch {}
  };

  const { data: inboxUsersRes, isLoading: usersLoading } = useQuery({
    queryKey: ["admin-inbox-users"],
    queryFn: async () => {
      const res = await fetch("/api/admin/inbox/users");
      return res.json();
    },
  });

  const inboxUsers: User[] = inboxUsersRes?.data || [];

  // Fetch the query user if provided
  const { data: queryUserRes } = useQuery({
    queryKey: ["user", userIdQuery],
    queryFn: async () => {
      if (!userIdQuery) return null;
      const res = await fetch(`/api/users/${userIdQuery}/public-profile`);
      return res.json();
    },
    enabled: !!userIdQuery,
  });

  // Combine inbox users and query user
  const queryUser = queryUserRes?.data;
  const displayUsers = [...inboxUsers];
  
  if (queryUser && !displayUsers.some(u => u.id === queryUser.id)) {
    displayUsers.unshift(queryUser);
  }

  // Auto-select query user on mount or when data loads
  useEffect(() => {
    if (userIdQuery && displayUsers.length > 0) {
      const targetUser = displayUsers.find(u => u.id === userIdQuery);
      if (targetUser && !selectedUser) {
        setSelectedUser(targetUser);
        setShowChatOnMobile(true);
      }
    }
  }, [userIdQuery, displayUsers, selectedUser]);

  const { data: messagesRes, refetch: refetchMessages } = useQuery({
    queryKey: ["messages", selectedUser?.id],
    queryFn: async () => {
      if (!selectedUser) return null;
      const res = await fetch(`/api/chat?peerId=${selectedUser.id}`);
      return res.json();
    },
    enabled: !!selectedUser,
  });

  useEffect(() => {
    if (messagesRes?.data) {
      setMessages(messagesRes.data);
    }
  }, [messagesRes]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const currentUserId = session?.user?.id;
  const chatChannelId = currentUserId && selectedUser
    ? `chat-${[currentUserId, selectedUser.id].sort().join("-")}`
    : "";

  usePusherChat(chatChannelId, (incomingMsg: any) => {
    if (incomingMsg.isDeleted) {
      setMessages((prev) => prev.map((m) => m.id === incomingMsg.id ? { ...m, ...incomingMsg } : m));
      return;
    }

    if (incomingMsg.senderId === currentUserId) return;

    setMessages((prev) => {
      if (prev.some((m) => m.id === incomingMsg.id)) return prev;
      return [...prev, incomingMsg];
    });
  });

  const handleDelete = async (msgId: string) => {
    try {
      const res = await fetch(`/api/chat/${msgId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Failed to delete message");
        return;
      }
      setMessages((prev) => prev.map((m) => m.id === msgId ? data.data : m));
      toast.success("Message deleted");
    } catch {
      toast.error("Failed to delete message");
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !selectedUser) return;

    const tempId = Date.now().toString();
    const newMsg: Message = {
      id: tempId,
      senderId: currentUserId as string,
      receiverId: selectedUser.id,
      content: inputValue,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputValue("");

    try {
      await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiverId: selectedUser.id,
          content: newMsg.content,
        }),
      });
    } catch (error) {
      console.error("Failed to send message", error);
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedUser) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Only images are allowed');
      return;
    }

    setIsUploading(true);

    try {
      const res = await uploadFiles("chatImage", { files: [file] });
      
      if (res && res.length > 0) {
        const imageUrl = res[0].url;
        const tempId = Date.now().toString();
        const newMsg: Message = {
          id: tempId,
          senderId: currentUserId as string,
          receiverId: selectedUser.id,
          content: `![image](${imageUrl})`,
          createdAt: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, newMsg]);

        await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            receiverId: selectedUser.id,
            content: newMsg.content,
          }),
        });
      }
    } catch (error) {
      toast.error('An error occurred during upload');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSelectUser = (user: User) => {
    setSelectedUser(user);
    setShowChatOnMobile(true);
    markAsRead(user.id);
  };

  const handleBackToList = () => {
    setShowChatOnMobile(false);
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] md:h-[calc(100vh-8rem)] gap-0 md:gap-4 w-full max-w-6xl mx-auto">
      {/* Users List — hidden on mobile when chat is shown */}
      <Card className={`${showChatOnMobile ? 'hidden md:flex' : 'flex'} w-full md:w-1/3 flex-col md:min-w-[220px] shadow-sm overflow-hidden`}>
        <CardHeader className="py-4 border-b shrink-0 bg-muted/10">
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            Support Inbox
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-0 flex flex-col overflow-hidden min-h-0">
          <ScrollArea className="flex-1 h-full">
            {usersLoading ? (
              <div className="p-4 text-center text-muted-foreground text-sm">Loading...</div>
            ) : displayUsers.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground text-sm">No messages yet.</div>
            ) : (
              <div className="flex flex-col">
                {displayUsers.map((user) => (
                  <button
                    key={user.id}
                    className={`flex items-center gap-3 p-3 text-left transition-colors hover:bg-muted/50 border-b border-border/50 ${
                      selectedUser?.id === user.id ? "bg-muted" : ""
                    }`}
                    onClick={() => handleSelectUser(user)}
                  >
                    <div className="relative">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={user.image || ""} />
                        <AvatarFallback><UserIcon className="h-5 w-5" /></AvatarFallback>
                      </Avatar>
                      {onlineUsers.has(user.id) && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full" />
                      )}
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <h4 className="font-medium truncate">{user.username}</h4>
                      <p className="text-xs text-muted-foreground truncate">{user.role === "ADMIN" ? "Admin" : "User"}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Chat Area — hidden on mobile when user list is shown */}
      <Card className={`${showChatOnMobile ? 'flex' : 'hidden md:flex'} flex-1 flex-col shadow-sm overflow-hidden`}>
        {selectedUser ? (
          <>
            <CardHeader className="py-3 md:py-4 border-b flex flex-row items-center gap-3 shrink-0 bg-muted/5">
              {/* Back button for mobile */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden h-8 w-8 shrink-0"
                onClick={handleBackToList}
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <Avatar className="h-8 w-8 md:h-10 md:w-10">
                <AvatarImage src={selectedUser.image || ""} />
                <AvatarFallback><UserIcon className="h-5 w-5" /></AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0">
                <CardTitle className="text-base md:text-lg truncate">{selectedUser.username}</CardTitle>
                <span className="text-xs text-muted-foreground">
                  {onlineUsers.has(selectedUser.id) ? "Online" : "Offline"}
                </span>
              </div>
            </CardHeader>
            <CardContent className="flex-1 p-3 md:p-4 flex flex-col overflow-hidden min-h-0">
              <div 
                ref={scrollRef} 
                className="flex-1 overflow-y-auto space-y-4 pr-2 md:pr-4 pb-4"
              >
                {messages.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
                    No messages yet.
                  </div>
                ) : (
                  messages.map((msg, index) => {
                    const isMine = msg.senderId === currentUserId;
                    const msgDate = getDateKey(msg.createdAt);
                    const prevDate = index > 0 ? getDateKey(messages[index - 1].createdAt) : null;
                    const showDateSeparator = msgDate !== prevDate;

                    return (
                      <div key={msg.id}>
                        {showDateSeparator && (
                          <div className="flex items-center gap-3 my-4">
                            <div className="flex-1 h-px bg-border" />
                            <span className="text-[11px] text-muted-foreground font-medium bg-background px-3 py-1 rounded-full border">
                              {formatDateLabel(new Date(msg.createdAt))}
                            </span>
                            <div className="flex-1 h-px bg-border" />
                          </div>
                        )}
                        <div
                          className={`flex items-center gap-2 group max-w-[85%] md:max-w-[70%] ${
                            isMine ? "ml-auto flex-row-reverse" : "mr-auto flex-row"
                          }`}
                        >
                          {isMine && !msg.isDeleted && (Date.now() - new Date(msg.createdAt).getTime() <= 3 * 60 * 1000) && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-6 w-6 shrink-0 md:opacity-0 md:group-hover:opacity-100 transition-opacity" 
                              onClick={() => handleDelete(msg.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5 text-destructive" />
                            </Button>
                          )}
                          <div className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}>
                            {(() => {
                              // Parse combined image+caption messages
                              const lines = msg.content.split('\n');
                              const imageUrls: string[] = [];
                              const textLines: string[] = [];
                              lines.forEach(line => {
                                const match = line.match(/^!\[image\]\((.+?)\)$/);
                                if (match) imageUrls.push(match[1]);
                                else if (line.trim()) textLines.push(line);
                              });
                              const captionText = textLines.join('\n');

                              if (imageUrls.length > 0) {
                                return (
                                  <div
                                    className={`rounded-2xl max-w-[260px] sm:max-w-[300px] md:max-w-[340px] ${
                                      msg.isDeleted
                                        ? "bg-muted/50 text-muted-foreground italic p-3"
                                        : isMine
                                          ? "bg-primary text-primary-foreground rounded-tr-sm"
                                          : "bg-muted rounded-tl-sm"
                                    }`}
                                  >
                                    <div className={`p-1.5 ${imageUrls.length > 1 ? 'grid grid-cols-2 gap-1.5' : ''}`}>
                                      {imageUrls.map((url, i) => (
                                        <img
                                          key={i}
                                          src={url}
                                          alt="Uploaded"
                                          className={`rounded-xl cursor-pointer hover:opacity-90 transition-opacity object-cover w-full ${
                                            imageUrls.length === 1 ? 'max-h-[280px]'
                                            : imageUrls.length === 3 && i === 0 ? 'col-span-2 max-h-[180px]'
                                            : 'max-h-[140px]'
                                          }`}
                                          onClick={() => window.open(url, '_blank')}
                                        />
                                      ))}
                                    </div>
                                    {captionText && (
                                      <p className={`text-sm break-words px-3 py-2 ${isMine ? "text-right" : ""}`}>{captionText}</p>
                                    )}
                                  </div>
                                );
                              }

                              return (
                                <div
                                  className={`px-3 md:px-4 py-2 rounded-2xl ${
                                    msg.isDeleted
                                      ? "bg-muted/50 text-muted-foreground italic"
                                      : isMine
                                        ? "bg-primary text-primary-foreground rounded-tr-sm"
                                        : "bg-muted rounded-tl-sm"
                                  }`}
                                >
                                  <p className="text-sm break-words">{msg.content}</p>
                                </div>
                              );
                            })()}
                            <span className="text-[10px] text-muted-foreground mt-1 px-1">
                              {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              <form onSubmit={handleSendMessage} className="mt-auto flex gap-2 pt-2 shrink-0 border-t mt-2">
                <Popover>
                  <PopoverTrigger render={
                    <Button variant="outline" size="icon" className="rounded-full shrink-0 h-10 w-10">
                      <Smile className="h-5 w-5 text-muted-foreground" />
                    </Button>
                  } />
                  <PopoverContent side="top" align="start" className="w-auto p-0 bg-transparent border-none shadow-none">
                    <EmojiPicker onEmojiClick={(emoji) => setInputValue((prev) => prev + emoji.emoji)} />
                  </PopoverContent>
                </Popover>
                <Input
                  placeholder="Reply to user..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="flex-1 rounded-full bg-muted/50 h-10"
                />
                <Button type="submit" size="icon" className="rounded-full shadow-md shrink-0 h-10 w-10">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </CardContent>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-muted-foreground bg-muted/5 rounded-lg border-2 border-dashed m-4">
            <div className="text-center">
              <MessageSquare className="mx-auto h-12 w-12 opacity-20 mb-4" />
              <p>Select a user to view their report or message</p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function AdminInboxPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-full">Loading inbox...</div>}>
      <AdminInboxContent />
    </Suspense>
  );
}
