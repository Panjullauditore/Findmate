"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users, ShieldBan, ShieldCheck, User, Star, Trash2, Search, Activity, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

interface UserData {
  id: string;
  username: string | null;
  email: string | null;
  fullName: string | null;
  image: string | null;
  isBanned: boolean;
  isOnline: boolean;
  totalRating: number;
  totalMatches: number;
  createdAt: string;
  lastSeen: string;
}

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [userToDelete, setUserToDelete] = useState<{ id: string; username: string | null } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const res = await fetch("/api/admin/users");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const banMutation = useMutation({
    mutationFn: async ({ userId, isBanned }: { userId: string; isBanned: boolean }) => {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, isBanned }),
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: (_, variables) => {
      toast.success(variables.isBanned ? "User has been banned." : "User has been unbanned.");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: () => toast.error("Failed to update user."),
  });

  const deleteMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await fetch("/api/admin/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete user");
      return data;
    },
    onSuccess: () => {
      toast.success("User deleted permanently.");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setUserToDelete(null);
    },
    onError: (err: any) => toast.error(err.message || "Failed to delete user."),
  });

  const users: UserData[] = data?.data || [];

  const totalUsers = users.length;
  const onlineUsers = users.filter((u) => u.isOnline).length;
  const bannedUsers = users.filter((u) => u.isBanned).length;

  const filteredUsers = users.filter((user) => {
    const q = searchQuery.toLowerCase();
    return (
      (user.username && user.username.toLowerCase().includes(q)) ||
      (user.email && user.email.toLowerCase().includes(q)) ||
      (user.fullName && user.fullName.toLowerCase().includes(q))
    );
  });

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 bg-muted/5 dark:bg-muted/10">
      <div className="flex items-center gap-3">
        <Users className="h-7 w-7 md:h-8 md:w-8 text-primary" />
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Manage Users</h1>
          <p className="text-sm md:text-base text-muted-foreground">Monitor, ban, or remove accounts across the platform.</p>
        </div>
      </div>

      {/* Stats Summary Grid */}
      <div className="grid gap-4 sm:grid-cols-3">
        {/* Total Users */}
        <Card className="relative overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(59,130,246,0.1)] hover:border-blue-500/30">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Users</p>
              <h3 className="text-2xl md:text-3xl font-black">{totalUsers}</h3>
            </div>
            <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 border border-blue-500/20 shadow-inner">
              <Users className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        {/* Online Now */}
        <Card className="relative overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(34,197,94,0.1)] hover:border-green-500/30">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Online Now</p>
              <h3 className="text-2xl md:text-3xl font-black text-green-500">{onlineUsers}</h3>
            </div>
            <div className="h-12 w-12 rounded-xl bg-green-500/10 flex items-center justify-center text-green-500 border border-green-500/20 shadow-inner">
              <Activity className="h-6 w-6 animate-pulse" />
            </div>
          </CardContent>
        </Card>

        {/* Banned Users */}
        <Card className="relative overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(239,68,68,0.1)] hover:border-red-500/30">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Banned Accounts</p>
              <h3 className="text-2xl md:text-3xl font-black text-red-500">{bannedUsers}</h3>
            </div>
            <div className="h-12 w-12 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500 border border-red-500/20 shadow-inner">
              <ShieldAlert className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users List Card */}
      <Card className="shadow-lg border-muted/30">
        <CardHeader className="pb-4 border-b bg-muted/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg">Registered Accounts</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">Showing {filteredUsers.length} of {totalUsers} users</p>
          </div>
          <div className="relative w-full md:max-w-xs shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by username or email..."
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
              <span>Fetching community directory...</span>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <Users className="mx-auto h-12 w-12 opacity-20 mb-4" />
              <p className="text-sm font-medium">No accounts match your query.</p>
              <p className="text-xs mt-1">Try refining your keywords or search query.</p>
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <div className="divide-y divide-border/60">
                {filteredUsers.map((user) => (
                  <div
                    key={user.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-3 transition-colors hover:bg-muted/10 ${
                      user.isBanned ? "bg-red-500/5 dark:bg-red-500/[0.02]" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3 md:gap-4 min-w-0">
                      <div className="relative shrink-0">
                        <Avatar className="h-10 w-10 md:h-12 md:w-12 border-2 border-background shadow-sm">
                          <AvatarImage src={user.image || ""} />
                          <AvatarFallback>
                            <User className="h-5 w-5" />
                          </AvatarFallback>
                        </Avatar>
                        {user.isOnline && (
                          <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full shadow-sm" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-sm md:text-base truncate leading-none">{user.username || "No username"}</p>
                          {user.isBanned && (
                            <Badge variant="destructive" className="text-[9px] px-1 py-0 h-4">BANNED</Badge>
                          )}
                          {user.isOnline && (
                            <Badge variant="secondary" className="bg-green-500/10 text-green-500 hover:bg-green-500/20 text-[9px] px-1 py-0 h-4 border-green-500/10">ONLINE</Badge>
                          )}
                        </div>
                        <p className="text-xs md:text-sm text-muted-foreground truncate mt-1">{user.email}</p>
                        <div className="flex items-center gap-3 mt-1.5 text-[10px] md:text-xs text-muted-foreground flex-wrap">
                          <span className="flex items-center gap-1 bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded border border-amber-500/20">
                            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                            {user.totalRating.toFixed(1)}
                          </span>
                          <span>Matches: <strong className="text-foreground font-semibold">{user.totalMatches}</strong></span>
                          <span>Joined: {new Date(user.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 w-full sm:w-auto flex items-center gap-2">
                      {user.isBanned ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 sm:flex-none h-8 text-xs text-green-600 border-green-500/30 hover:bg-green-600 hover:text-white"
                          disabled={banMutation.isPending}
                          onClick={() => banMutation.mutate({ userId: user.id, isBanned: false })}
                        >
                          <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />
                          Unban
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 sm:flex-none h-8 text-xs text-destructive border-destructive/30 hover:bg-destructive hover:text-white"
                          disabled={banMutation.isPending}
                          onClick={() => banMutation.mutate({ userId: user.id, isBanned: true })}
                        >
                          <ShieldBan className="h-3.5 w-3.5 mr-1.5" />
                          Ban
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs text-destructive border-destructive/20 hover:bg-destructive/10 hover:border-destructive/40"
                        disabled={deleteMutation.isPending}
                        onClick={() => setUserToDelete(user)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        isOpen={!!userToDelete}
        onClose={() => setUserToDelete(null)}
        onConfirm={() => {
          if (userToDelete) {
            deleteMutation.mutate(userToDelete.id);
          }
        }}
        title="Delete User permanently"
        description={`Permanently delete ${userToDelete?.username || "this user"}? This will remove ALL their data (messages, reviews, preferences, etc). This cannot be undone.`}
        confirmText="Delete"
        isDestructive
      />
    </div>
  );
}
