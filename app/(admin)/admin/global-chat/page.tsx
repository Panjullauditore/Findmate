"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Globe, Trash2, User } from "lucide-react";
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Globe className="h-7 w-7 md:h-8 md:w-8 text-purple-500" />
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Global Chat Moderation</h1>
          <p className="text-sm md:text-base text-muted-foreground">Review and remove inappropriate messages.</p>
        </div>
        <Badge variant="secondary" className="shrink-0">{messages.length} messages</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Messages</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-10 text-muted-foreground">Loading messages...</div>
          ) : messages.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <Globe className="mx-auto h-12 w-12 opacity-20 mb-4" />
              No global chat messages yet.
            </div>
          ) : (
            <ScrollArea className="h-[600px]">
              <div className="space-y-2">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="flex items-start gap-3 p-3 rounded-lg border bg-muted/10 hover:bg-muted/20 transition-colors group"
                  >
                    <Avatar className="h-8 w-8 shrink-0 mt-0.5">
                      <AvatarImage src={msg.user.image || ""} />
                      <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-semibold">{msg.user.username}</span>
                        {msg.user.role === "ADMIN" && (
                          <Badge variant="destructive" className="text-[9px] h-4 px-1">ADMIN</Badge>
                        )}
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(msg.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-foreground break-words">{msg.content}</p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 shrink-0 text-destructive md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                      disabled={deleteMutation.isPending}
                      onClick={() => deleteMutation.mutate(msg.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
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
