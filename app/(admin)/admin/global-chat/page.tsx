"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Globe, Trash2, User, Search, ShieldAlert, MessageSquare, Clock } from "lucide-react";
import { toast } from "sonner";

interface GlobalMsg {
  id: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    username: string;
    image: string | null;
    role: string;
  };
}

export default function AdminGlobalChatPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-global-chat"],
    queryFn: async () => {
      const res = await fetch("/api/global-chat");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (messageId: string) => {
      const res = await fetch("/api/admin/global-chat", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messageId }),
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Message deleted.");
      queryClient.invalidateQueries({ queryKey: ["admin-global-chat"] });
    },
    onError: () => toast.error("Failed to delete message."),
  });

  const messages: GlobalMsg[] = data?.data || [];

  const totalMessagesCount = messages.length;
  const adminMessagesCount = messages.filter((m) => m.user.role === "ADMIN").length;
  const latestMessageDate = messages.length > 0 ? new Date(messages[0].createdAt).toLocaleTimeString() : "N/A";

  const filteredMessages = messages.filter((msg) => {
    const q = searchQuery.toLowerCase();
    return (
      msg.content.toLowerCase().includes(q) ||
      msg.user.username.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 bg-muted/5 dark:bg-muted/10">
      <div className="flex items-center gap-3">
        <Globe className="h-7 w-7 md:h-8 md:w-8 text-primary" />
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Global Chat Moderation</h1>
          <p className="text-sm md:text-base text-muted-foreground">Review log history and delete inappropriate or spam messages.</p>
        </div>
      </div>

      {/* Stats Summary Grid */}
      <div className="grid gap-4 sm:grid-cols-3">
        {/* Total Messages */}
        <Card className="relative overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(168,85,247,0.1)] hover:border-purple-500/30">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Messages Cached</p>
              <h3 className="text-2xl md:text-3xl font-black text-purple-500">{totalMessagesCount}</h3>
            </div>
            <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500 border border-purple-500/20 shadow-inner">
              <MessageSquare className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        {/* Admin Messages */}
        <Card className="relative overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(239,68,68,0.1)] hover:border-red-500/30">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">System/Admin Posts</p>
              <h3 className="text-2xl md:text-3xl font-black text-red-500">{adminMessagesCount}</h3>
            </div>
            <div className="h-12 w-12 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500 border border-red-500/20 shadow-inner">
              <ShieldAlert className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        {/* Latest Activity */}
        <Card className="relative overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(59,130,246,0.1)] hover:border-blue-500/30">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Latest Message</p>
              <h3 className="text-xl md:text-2xl font-black text-blue-500 truncate">{latestMessageDate}</h3>
            </div>
            <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 border border-blue-500/20 shadow-inner">
              <Clock className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Moderation Card */}
      <Card className="shadow-lg border-muted/30">
        <CardHeader className="pb-4 border-b bg-muted/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg">Recent Broadcasts</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">Showing {filteredMessages.length} of {totalMessagesCount} messages</p>
          </div>
          <div className="relative w-full md:max-w-xs shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Filter by sender or text..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-xs rounded-lg"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="text-center py-20 text-muted-foreground text-sm flex flex-col items-center justify-center gap-2">
              <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              <span>Fetching broadcast records...</span>
            </div>
          ) : filteredMessages.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <Globe className="mx-auto h-12 w-12 opacity-20 mb-4" />
              <p className="text-sm font-semibold">No messages match your criteria.</p>
              <p className="text-xs mt-1">Try searching for other words or names.</p>
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <div className="divide-y divide-border/60">
                {filteredMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="flex items-start justify-between p-4 gap-3 transition-colors hover:bg-muted/10 group"
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <Avatar className="h-9 w-9 shrink-0 mt-0.5 border shadow-sm">
                        <AvatarImage src={msg.user.image || ""} />
                        <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                          <span className="text-sm font-semibold text-foreground leading-none">{msg.user.username}</span>
                          {msg.user.role === "ADMIN" && (
                            <Badge variant="destructive" className="text-[9px] h-4 px-1 py-0 leading-none">ADMIN</Badge>
                          )}
                          <span className="text-[10px] text-muted-foreground">
                            {new Date(msg.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs md:text-sm text-muted-foreground break-words mt-1 bg-muted/20 p-2.5 rounded-lg border border-border/40 font-medium">
                          {msg.content}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 ml-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive rounded-lg md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                        disabled={deleteMutation.isPending}
                        onClick={() => deleteMutation.mutate(msg.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
