"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { usePusherChat, usePusherNotifications } from "@/hooks/use-pusher";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, User as UserIcon, MessageSquare, Smile, Trash2, Paperclip, ArrowLeft, BadgeCheck, X, Plus } from "lucide-react";
import { ReviewModal } from "@/components/review-modal";
import { ReportModal } from "@/components/report-modal";
import { UnfriendModal } from "@/components/unfriend-modal";
import EmojiPicker from "emoji-picker-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "sonner";
import { useChatStore } from "@/store/chatStore";
import { usePresenceStore } from "@/store/presenceStore";
import { formatDateLabel, getDateKey } from "@/lib/date-utils";
import { uploadFiles } from "@/utils/uploadthing";
import { DarkMatterBorder } from "@/components/reactbits/dark-matter-border";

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

function ChatContent() {
  const searchParams = useSearchParams();
  const userIdQuery = searchParams.get("user");
  const isSupportQuery = searchParams.get("isSupport") === "true";
  const { data: session } = useSession();
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [showChatOnMobile, setShowChatOnMobile] = useState(false);
  const [previewImages, setPreviewImages] = useState<{ file: File; url: string }[]>([]);
  const [imageCaption, setImageCaption] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addMoreInputRef = useRef<HTMLInputElement>(null);
  const captionInputRef = useRef<HTMLInputElement>(null);
  const resetChat = useChatStore((s) => s.reset);
  const onlineUsers = usePresenceStore((s) => s.onlineUsers);

  // Reset chat badge when visiting chat page
  useEffect(() => {
    resetChat();
  }, [resetChat]);

  const { data: friendsRes, isLoading: friendsLoading, refetch: refetchFriends } = useQuery({
    queryKey: ["friends"],
    queryFn: async () => {
      const res = await fetch("/api/friends");
      return res.json();
    },
  });

  usePusherNotifications(session?.user?.id as string, (notif) => {
    if (notif.type === "FRIEND_ACCEPTED" || notif.type === "FRIEND_REQUEST" || notif.type === "FRIEND_REMOVED") {
      refetchFriends();
      if (notif.type === "FRIEND_REMOVED" && selectedUser?.id === notif.data?.removerId) {
        setSelectedUser(null);
        toast.info("This user has removed you from their friends list.");
      }
    }
  });

  const friends: User[] = friendsRes?.data || [];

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

  // Combine friends and query user
  const queryUser = queryUserRes?.data;
  const displayFriends = isSupportQuery
    ? (queryUser ? [queryUser] : [])
    : [...friends];
  
  if (!isSupportQuery && queryUser && !displayFriends.some(f => f.id === queryUser.id)) {
    const isFriend = friends.some(f => f.id === queryUser.id);
    const isTargetAdmin = queryUser.role === "ADMIN";
    const isMeAdmin = session?.user?.role === "ADMIN";
    if (isFriend || isTargetAdmin || isMeAdmin) {
      displayFriends.unshift(queryUser); // Add query user to top of the list
    }
  }

  // Validate friendship access for direct URL navigation
  useEffect(() => {
    if (userIdQuery && queryUserRes && !friendsLoading) {
      const targetUser = queryUserRes.data;
      if (!targetUser) return;

      const isFriend = friends.some(f => f.id === userIdQuery);
      const isTargetAdmin = targetUser.role === "ADMIN";
      const isMeAdmin = session?.user?.role === "ADMIN";

      if (!isFriend && !isTargetAdmin && !isMeAdmin && !isSupportQuery) {
        toast.error("You can only chat with users who are your friends.");
        
        // Remove 'user' search parameter from URL
        const url = new URL(window.location.href);
        url.searchParams.delete("user");
        window.history.replaceState({}, "", url.pathname + url.search);
        
        setSelectedUser(null);
        setShowChatOnMobile(false);
      }
    }
  }, [userIdQuery, queryUserRes, friendsLoading, friends, session, isSupportQuery]);

  // Auto-select query user on mount or when data loads
  useEffect(() => {
    if (userIdQuery && displayFriends.length > 0) {
      const targetUser = displayFriends.find(f => f.id === userIdQuery);
      if (targetUser && !selectedUser) {
        setSelectedUser(targetUser);
        setShowChatOnMobile(true);
      }
    }
  }, [userIdQuery, displayFriends, selectedUser]);

  // Reset selected user when navigating away from a specific user query (e.g. clicking 'Chat' from 'Contact Support')
  useEffect(() => {
    if (!userIdQuery) {
      setSelectedUser(null);
      setShowChatOnMobile(false);
    }
  }, [userIdQuery]);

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

    // Skip messages sent by current user (already added optimistically)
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
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiverId: selectedUser.id,
          content: newMsg.content,
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setMessages((prev) => prev.map((m) => m.id === tempId ? data.data : m));
      }
    } catch (error) {
      console.error("Failed to send message", error);
      // Rollback optimistic update
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0 || !selectedUser) return;

    const imageFiles = files.filter(f => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      toast.error('Only images are allowed');
      return;
    }

    const remaining = 5 - previewImages.length;
    const toAdd = imageFiles.slice(0, remaining);

    if (imageFiles.length > remaining) {
      toast.error(`Maximum 5 images. Only ${remaining} more can be added.`);
    }

    const newPreviews = toAdd.map(file => ({
      file,
      url: URL.createObjectURL(file),
    }));

    setPreviewImages(prev => [...prev, ...newPreviews]);
    if (previewImages.length === 0) setImageCaption("");
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (addMoreInputRef.current) addMoreInputRef.current.value = '';

    setTimeout(() => captionInputRef.current?.focus(), 100);
  };

  const handleRemovePreviewImage = (index: number) => {
    setPreviewImages(prev => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].url);
      updated.splice(index, 1);
      return updated;
    });
  };

  const handleCancelPreview = () => {
    previewImages.forEach(img => URL.revokeObjectURL(img.url));
    setPreviewImages([]);
    setImageCaption("");
  };

  const handleSendImageWithCaption = async () => {
    if (previewImages.length === 0 || !selectedUser) return;

    setIsUploading(true);

    try {
      const res = await uploadFiles("chatImage", {
        files: previewImages.map(p => p.file),
      });

      if (res && res.length > 0) {
        // Build combined content: images + caption in one message
        const imageParts = res.map(r => `![image](${r.url})`).join('\n');
        const caption = imageCaption.trim();
        const combinedContent = caption ? `${imageParts}\n${caption}` : imageParts;

        const tempId = Date.now().toString();
        const combinedMsg: Message = {
          id: tempId,
          senderId: currentUserId as string,
          receiverId: selectedUser.id,
          content: combinedContent,
          createdAt: new Date().toISOString(),
        };
        setMessages(prev => [...prev, combinedMsg]);
        const chatRes = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ receiverId: selectedUser.id, content: combinedMsg.content }),
        });
        const data = await chatRes.json();
        if (data.success && data.data) {
          setMessages((prev) => prev.map((m) => m.id === tempId ? data.data : m));
        }
      }
    } catch (error) {
      toast.error('An error occurred during upload');
    } finally {
      setIsUploading(false);
      handleCancelPreview();
    }
  };

  const handleSelectUser = (user: User) => {
    setSelectedUser(user);
    setShowChatOnMobile(true);
  };

  const handleBackToList = () => {
    setShowChatOnMobile(false);
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] md:h-screen gap-0 md:gap-0">
      {/* Friends List */}
      <div className={`${showChatOnMobile ? 'hidden md:flex' : 'flex'} w-full md:w-72 lg:w-80 flex-col border-r overflow-hidden bg-background`}>
        <div className="py-4 px-4 border-b shrink-0">
          <h2 className="text-lg font-semibold">{isSupportQuery ? "Contact Admin" : "Messages"}</h2>
        </div>
        <div className="flex-1 p-0 flex flex-col overflow-hidden min-h-0">
          <ScrollArea className="flex-1 h-full">
            {isSupportQuery && !queryUser ? (
              <div className="p-4 text-center text-muted-foreground text-sm">Loading admin details...</div>
            ) : !isSupportQuery && friendsLoading ? (
              <div className="p-4 text-center text-muted-foreground text-sm">Loading...</div>
            ) : displayFriends.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground text-sm">
                {isSupportQuery ? "Admin details not found." : "No friends yet. Add players from the Find page!"}
              </div>
            ) : (
              <div className="flex flex-col">
                {displayFriends.map((friend) => (
                  <button
                    key={friend.id}
                    className={`flex items-center gap-3 p-3 text-left transition-colors hover:bg-muted/50 ${
                      selectedUser?.id === friend.id ? "bg-muted" : ""
                    }`}
                    onClick={() => handleSelectUser(friend)}
                  >
                    <div className="relative">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={friend.image || ""} />
                        <AvatarFallback><UserIcon className="h-5 w-5" /></AvatarFallback>
                      </Avatar>
                      {onlineUsers.has(friend.id) && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full" />
                      )}
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <h4 className="font-medium truncate flex items-center gap-1">
                        <span className={friend.role === "ADMIN" ? "bg-gradient-to-r from-purple-400 via-fuchsia-300 to-purple-500 bg-clip-text text-transparent animate-text-shine" : ""}>
                          {friend.username}
                        </span>
                        {friend.role === "ADMIN" && (
                          <span title="Verified Admin" className="flex shrink-0">
                            <BadgeCheck className="h-5 w-5 text-white fill-blue-500" />
                          </span>
                        )}
                      </h4>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </div>

      {/* Chat Area — hidden on mobile when friends list is shown */}
      <div className={`${showChatOnMobile ? 'flex' : 'hidden md:flex'} flex-1 flex-col overflow-hidden bg-background`}>
        {selectedUser ? (
          <>
            <div className="py-3 md:py-4 px-4 border-b flex flex-row items-center gap-3 shrink-0">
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
                <h2 className="text-base md:text-lg font-semibold truncate flex items-center gap-1.5">
                  <span className={selectedUser.role === "ADMIN" ? "bg-gradient-to-r from-purple-400 via-fuchsia-300 to-purple-500 bg-clip-text text-transparent animate-text-shine" : ""}>
                    {selectedUser.username}
                  </span>
                  {selectedUser.role === "ADMIN" && (
                    <span title="Verified Admin" className="flex shrink-0">
                      <BadgeCheck className="h-5 w-5 text-white fill-blue-500" />
                    </span>
                  )}
                </h2>
                <span className="text-xs text-muted-foreground">
                  {onlineUsers.has(selectedUser.id) ? "Online" : "Offline"}
                </span>
              </div>
              <div className="ml-auto flex items-center gap-1 md:gap-2 shrink-0">
                {selectedUser.role !== "ADMIN" && (
                  <>
                    <ReportModal reportedId={selectedUser.id} reportedName={selectedUser.username} />
                    <ReviewModal reviewedId={selectedUser.id} reviewedName={selectedUser.username} />
                  </>
                )}
                {friends.some(f => f.id === selectedUser.id) && (
                  <UnfriendModal
                    friendId={selectedUser.id}
                    friendName={selectedUser.username}
                    onUnfriendSuccess={() => {
                      refetchFriends();
                      setSelectedUser(null);
                    }}
                  />
                )}
              </div>
            </div>
            <div className="flex-1 p-3 md:p-4 flex flex-col overflow-hidden min-h-0 relative">
              <div 
                ref={scrollRef} 
                className="flex-1 overflow-y-auto space-y-4 pr-2 md:pr-4 pb-4"
              >
                {messages.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
                    No messages yet. Say hi!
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
                          className={`flex items-center gap-2 group w-fit max-w-[85%] md:max-w-[70%] ${
                            isMine ? "ml-auto flex-row" : "mr-auto flex-row"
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
                                const match = line.match(/^\!\[image\]\((.+?)\)$/);
                                if (match) imageUrls.push(match[1]);
                                else if (line.trim()) textLines.push(line);
                              });
                              const captionText = textLines.join('\n');

                              if (imageUrls.length > 0) {
                                return (
                                  <div
                                    className={`rounded-2xl max-w-[260px] sm:max-w-[300px] md:max-w-[340px] relative ${
                                      msg.isDeleted
                                        ? "bg-muted/50 text-muted-foreground italic p-3"
                                        : isMine
                                          ? "bg-zinc-800 border border-zinc-700 rounded-tr-sm"
                                          : "bg-muted border border-border/50 rounded-tl-sm"
                                    }`}
                                  >
                                    {!isMine && selectedUser?.role === "ADMIN" && <DarkMatterBorder isRight={false} />}
                                    {isMine && session?.user?.role === "ADMIN" && <DarkMatterBorder isRight={true} />}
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
                                      <p className={`text-sm break-words px-3 py-2 text-foreground ${isMine ? "text-right" : ""}`}>{captionText}</p>
                                    )}
                                  </div>
                                );
                              }

                              return (
                                <div
                                  className={`px-3 md:px-4 py-2 rounded-2xl shadow-sm relative ${
                                    msg.isDeleted
                                      ? "bg-muted/50 text-muted-foreground italic"
                                      : isMine
                                        ? "bg-zinc-800 border border-zinc-700 text-zinc-100 rounded-tr-sm"
                                        : "bg-muted border border-border/50 text-foreground rounded-tl-sm"
                                  }`}
                                >
                                  {!isMine && selectedUser?.role === "ADMIN" && <DarkMatterBorder isRight={false} />}
                                  {isMine && session?.user?.role === "ADMIN" && <DarkMatterBorder isRight={true} />}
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

              {/* Image Preview Overlay (WhatsApp-style) */}
              {previewImages.length > 0 && (
                <div className="absolute inset-0 z-20 bg-background/95 backdrop-blur-sm flex flex-col">
                  {/* Preview Header */}
                  <div className="flex items-center justify-between px-4 py-3 border-b">
                    <div className="flex items-center gap-2">
                      <Paperclip className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Send {previewImages.length} image{previewImages.length > 1 ? 's' : ''}</span>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleCancelPreview}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Image Preview Grid */}
                  <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
                    <div className={`grid gap-3 max-w-full max-h-full ${previewImages.length === 1 ? 'grid-cols-1' : previewImages.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                      {previewImages.map((img, i) => (
                        <div key={i} className="relative group">
                          <img
                            src={img.url}
                            alt={`Preview ${i + 1}`}
                            className="max-h-[250px] w-full rounded-xl object-contain shadow-lg border"
                          />
                          <button
                            onClick={() => handleRemovePreviewImage(i)}
                            className="absolute top-2 right-2 h-6 w-6 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Add more + Caption + Send */}
                  <div className="px-4 py-3 border-t flex gap-2 items-center">
                    {previewImages.length < 5 && (
                      <>
                        <input type="file" accept="image/*" multiple className="hidden" ref={addMoreInputRef} onChange={handleImageUpload} />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="rounded-full shrink-0 h-10 w-10"
                          onClick={() => addMoreInputRef.current?.click()}
                        >
                          <Plus className="h-5 w-5 text-muted-foreground" />
                        </Button>
                      </>
                    )}
                    <Input
                      ref={captionInputRef}
                      placeholder="Add a caption..."
                      value={imageCaption}
                      onChange={(e) => setImageCaption(e.target.value)}
                      className="flex-1 rounded-full bg-muted/50 h-10"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendImageWithCaption();
                        }
                      }}
                      disabled={isUploading}
                    />
                    <Button
                      size="icon"
                      className="rounded-full shadow-md shrink-0 h-10 w-10"
                      onClick={handleSendImageWithCaption}
                      disabled={isUploading}
                    >
                      {isUploading ? (
                        <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              )}

              <form onSubmit={handleSendMessage} className="mt-auto flex gap-2 pt-2 shrink-0 border-t mt-2">
                {session?.user?.role === "USER" && selectedUser?.role === "ADMIN" && (
                  <>
                    <input type="file" accept="image/*" multiple className="hidden" ref={fileInputRef} onChange={handleImageUpload} />
                    <Button type="button" variant="outline" size="icon" className="rounded-full shrink-0 h-10 w-10 border-amber-200 hover:bg-amber-100 dark:border-amber-900 dark:hover:bg-amber-900/30" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                      <Paperclip className={`h-5 w-5 text-amber-500 ${isUploading ? 'animate-pulse' : ''}`} />
                    </Button>
                  </>
                )}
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
                  placeholder="Type a message..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="flex-1 rounded-full bg-muted/50 h-10"
                />
                <Button type="submit" size="icon" className="rounded-full shadow-md shrink-0 h-10 w-10">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-muted-foreground">
            <div className="text-center">
              <MessageSquare className="mx-auto h-12 w-12 opacity-20 mb-4" />
              <p>Select a friend to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-full">Loading chat...</div>}>
      <ChatContent />
    </Suspense>
  );
}
