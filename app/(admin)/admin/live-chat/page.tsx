"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { usePusherChat } from "@/hooks/use-pusher";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Globe, Send, LogIn, User as UserIcon, ShieldCheck, Smile, Trash2, Megaphone, BadgeCheck } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { DarkMatterBorder } from "@/components/reactbits/dark-matter-border";
import EmojiPicker from "emoji-picker-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { UserHoverCard } from "@/components/user-hover-card";
import { formatDateLabel, getDateKey } from "@/lib/date-utils";

interface GlobalMsg {
  id: string;
  content: string;
  isDeleted?: boolean;
  createdAt: string;
  user: {
    id: string;
    username: string;
    image: string | null;
    role: string;
  };
}

export default function AdminLiveGlobalChatPage() {
  const { data: session, status } = useSession();
  const [messages, setMessages] = useState<GlobalMsg[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isSystemBroadcast, setIsSystemBroadcast] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const isLoggedIn = status === "authenticated";

  const { data: messagesRes } = useQuery({
    queryKey: ["global-chat"],
    queryFn: async () => {
      const res = await fetch("/api/global-chat");
      return res.json();
    },
  });

  useEffect(() => {
    if (messagesRes?.data) {
      setMessages(messagesRes.data);
    }
  }, [messagesRes]);

  // Subscribe to Pusher global-chat channel
  usePusherChat("global-chat", (msg: any) => {
    if (msg.isDeleted) {
      setMessages((prev) => prev.map((m) => m.id === msg.id ? { ...m, ...msg } : m));
      return;
    }

    // Skip messages from current user (already added optimistically or via API response)
    if (msg.user.id === session?.user?.id) return;

    setMessages((prev) => {
      if (prev.some((m) => m.id === msg.id)) return prev;
      return [...prev, msg];
    });
  });

  const handleDelete = async (msgId: string) => {
    try {
      const res = await fetch(`/api/global-chat/${msgId}`, { method: "DELETE" });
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

  // Auto scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !isLoggedIn) return;

    let finalContent = inputValue;
    if (isSystemBroadcast && session?.user?.role === "ADMIN") {
      finalContent = `@@SYSTEM@@${inputValue}`;
    }

    const tempId = `temp-${Date.now()}`;
    const optimisticMsg: GlobalMsg = {
      id: tempId,
      content: finalContent,
      createdAt: new Date().toISOString(),
      user: {
        id: session?.user?.id || "",
        username: session?.user?.username || "",
        image: session?.user?.image || null,
        role: session?.user?.role || "USER",
      },
    };

    setMessages((prev) => [...prev, optimisticMsg]);
    setInputValue("");
    if (isSystemBroadcast) setIsSystemBroadcast(false);
    setIsSending(true);

    try {
      const res = await fetch("/api/global-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: optimisticMsg.content }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Failed to send message");
        // Rollback optimistic
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        return;
      }
      // Replace temp message with real one
      if (data.data) {
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? data.data : m))
        );
      }
    } catch {
      toast.error("Failed to send message");
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
    } finally {
      setIsSending(false);
    }
  };

  const latestSystemBroadcast = useMemo(() => {
    return [...messages].reverse().find(m => m.user.role === "ADMIN" && m.content.startsWith("@@SYSTEM@@") && !m.isDeleted);
  }, [messages]);

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] md:h-screen w-full bg-background">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3 px-4 md:px-6 py-3 border-b bg-background/80 backdrop-blur-sm shrink-0">
        <Globe className="h-6 w-6 md:h-7 md:w-7 text-purple-500" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg md:text-xl font-bold tracking-tight">Global Chat</h1>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
          </div>
          <p className="text-xs md:text-sm text-muted-foreground">Chat with the entire FindMate community in real-time.</p>
        </div>
        <Badge variant="secondary" className="shrink-0">
          {messages.length} messages
        </Badge>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col min-h-0 relative">
          {latestSystemBroadcast && (
            <div 
              className="absolute top-0 left-0 right-0 z-10 w-full bg-gradient-to-b from-amber-950/95 to-amber-900/95 shadow-[0_10px_30px_rgba(245,158,11,0.15)] border-b border-amber-500/30 backdrop-blur-md px-4 md:px-6 py-4 md:py-5 flex flex-col items-center justify-center text-center" 
            >
              {session?.user?.role === "ADMIN" && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="absolute right-4 top-1/2 -translate-y-1/2 h-8 w-8 text-amber-500/50 hover:text-red-400 hover:bg-destructive/20 transition-colors" 
                  onClick={() => handleDelete(latestSystemBroadcast.id)}
                  title="Delete Broadcast"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
              <div className="flex items-center gap-3 mb-2">
                <Megaphone className="h-5 w-5 text-amber-400 animate-pulse" />
                <span className="font-black text-amber-400 tracking-[0.2em] uppercase text-sm drop-shadow-md">Pinned System Broadcast</span>
                <Megaphone className="h-5 w-5 text-amber-400 animate-pulse" />
              </div>
              <p className="text-white font-bold text-lg md:text-xl lg:text-2xl drop-shadow-sm max-w-4xl px-4 md:px-8 line-clamp-2 leading-snug">
                {latestSystemBroadcast.content.replace("@@SYSTEM@@", "")}
              </p>
              <div className="text-[10px] text-amber-400/60 font-semibold uppercase tracking-wider mt-3 flex items-center gap-1.5">
                <span>{new Date(latestSystemBroadcast.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                <span>•</span>
                <span>BY ADMIN</span>
              </div>
            </div>
          )}

          {/* Messages */}
          <div
            ref={scrollRef}
            className={`flex-1 overflow-y-auto p-4 space-y-3 ${latestSystemBroadcast ? 'pt-36' : ''}`}
          >
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-20">
                <Globe className="h-16 w-16 opacity-10 mb-4" />
                <p className="text-lg font-medium">No messages yet</p>
                <p className="text-sm">Be the first to say hello!</p>
              </div>
            ) : (
              messages.map((msg, index) => {
                const isMe = msg.user.id === session?.user?.id;
                const isAdmin = msg.user.role === "ADMIN";
                const msgDate = getDateKey(msg.createdAt);
                const prevDate = index > 0 ? getDateKey(messages[index - 1].createdAt) : null;
                const showDateSeparator = msgDate !== prevDate;
                
                const isCurrentUserAdmin = session?.user?.role === "ADMIN";
                const canDelete = !msg.isDeleted && (
                  isCurrentUserAdmin || 
                  (isMe && (Date.now() - new Date(msg.createdAt).getTime() <= 3 * 60 * 1000))
                );

                const isSystem = isAdmin && msg.content.startsWith("@@SYSTEM@@");
                
                // HIDE SYSTEM MESSAGES FROM THE STREAM ENTIRELY (EVEN IF DELETED)
                if (isSystem) return null;

                return (
                  <div key={msg.id} id={`msg-${msg.id}`}>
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
                        className={`flex gap-3 items-start ${isMe ? "flex-row-reverse" : ""}`}
                      >
                      <UserHoverCard userId={msg.user.id} username={msg.user.username} image={msg.user.image} role={msg.user.role}>
                        <Avatar className="h-8 w-8 shrink-0 border border-border">
                          {msg.user.image && <AvatarImage src={msg.user.image} />}
                          <AvatarFallback className="text-xs">
                            <UserIcon className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                      </UserHoverCard>
                      <div className={`max-w-[85%] sm:max-w-[70%] flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className={`text-xs font-bold tracking-wide flex items-center gap-1 ${isAdmin ? "bg-gradient-to-r from-purple-400 via-fuchsia-300 to-purple-500 bg-clip-text text-transparent drop-shadow-[0_0_8px_rgba(192,132,252,0.6)] animate-text-shine" : "text-foreground"}`}>
                            {msg.user.username}
                            {isAdmin && (
                              <span title="Verified Admin" className="flex shrink-0">
                                <BadgeCheck className="h-5 w-5 text-white fill-blue-500" />
                              </span>
                            )}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                        <div className={`flex items-center gap-2 group ${isMe ? "flex-row" : "flex-row-reverse"}`}>
                          {canDelete && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-6 w-6 shrink-0 md:opacity-0 md:group-hover:opacity-100 transition-opacity" 
                              onClick={() => handleDelete(msg.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5 text-destructive" />
                            </Button>
                          )}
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

                            // Admin gets dark grey, User gets dark grey, Other gets muted
                            const bubbleClass = msg.isDeleted
                              ? "bg-muted/50 text-muted-foreground italic rounded-tl-sm"
                              : isAdmin && isMe
                                ? "bg-zinc-800 border border-zinc-700 text-zinc-100 rounded-tr-sm relative"
                                : isAdmin
                                  ? "bg-zinc-800 border border-zinc-700 text-zinc-100 rounded-tl-sm relative"
                                  : isMe
                                    ? "bg-zinc-800 border border-zinc-700 text-zinc-100 rounded-tr-sm shadow-sm"
                                    : "bg-muted text-foreground rounded-tl-sm";

                            if (imageUrls.length > 0) {
                              return (
                                <div className={`rounded-2xl max-w-[260px] sm:max-w-[300px] md:max-w-[340px] shadow-sm relative ${
                                  msg.isDeleted ? bubbleClass
                                  : isAdmin ? bubbleClass
                                  : isMe ? "bg-zinc-800 border border-zinc-700 rounded-tr-sm"
                                  : "bg-muted border border-border/50 rounded-tl-sm"
                                }`}>
                                  {!msg.isDeleted && isAdmin && <DarkMatterBorder isRight={isMe} />}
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
                                    <p className={`text-sm break-words px-3 py-2 ${isMe ? "text-right" : ""}`}>{captionText}</p>
                                  )}
                                </div>
                              );
                            }

                            return (
                                <div className={`px-3 md:px-4 py-2 rounded-2xl shadow-sm relative ${bubbleClass}`}>
                                  {!msg.isDeleted && isAdmin && <DarkMatterBorder isRight={isMe} />}
                                  <p className="text-sm break-words">{msg.content}</p>
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 border-t bg-muted/10">
            {isLoggedIn ? (
              <form onSubmit={handleSend} className="flex gap-2">
                {session?.user?.role === "ADMIN" && (
                  <Button 
                    type="button" 
                    variant={isSystemBroadcast ? "default" : "outline"}
                    size="icon" 
                    className={`rounded-full shrink-0 h-10 w-10 ${isSystemBroadcast ? "bg-amber-500 hover:bg-amber-600 text-white border-amber-500" : ""}`}
                    onClick={() => setIsSystemBroadcast(!isSystemBroadcast)}
                    title="Toggle System Broadcast"
                  >
                    <Megaphone className="h-5 w-5" />
                  </Button>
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
                  placeholder="Type a message to everyone..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="flex-1 rounded-full bg-background h-10"
                  disabled={isSending}
                />
                <Button type="submit" size="icon" className="rounded-full shrink-0 h-10 w-10" disabled={isSending || !inputValue.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            ) : (
              <div className="flex items-center justify-center gap-4 py-2">
                <p className="text-sm text-muted-foreground">You must be logged in to send messages.</p>
                <Link href="/login?callbackUrl=/global-chat">
                  <Button size="sm">
                    <LogIn className="h-4 w-4 mr-2" /> Log In to Chat
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
  );
}
