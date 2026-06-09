"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users, ShieldBan, ShieldCheck, User, Star, Trash2 } from "lucide-react";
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
  const [userToDelete, setUserToDelete] = useState<{ id: string, username: string | null } | null>(null);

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
    },
    onError: (err: any) => toast.error(err.message || "Failed to delete user."),
  });

  const users: UserData[] = data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Users className="h-7 w-7 md:h-8 md:w-8 text-primary" />
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Manage Users</h1>
          <p className="text-sm md:text-base text-muted-foreground">View, ban, or unban platform users.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Users ({users.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-10 text-muted-foreground">Loading users...</div>
          ) : users.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">No users found.</div>
          ) : (
            <ScrollArea className="h-[600px]">
              <div className="space-y-3">
                {users.map((user) => (
                  <div
                    key={user.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between p-3 md:p-4 rounded-xl border gap-3 ${
                      user.isBanned ? "bg-destructive/5 border-destructive/20" : "bg-muted/20"
                    }`}
                  >
                    <div className="flex items-center gap-3 md:gap-4 min-w-0">
                      <div className="relative shrink-0">
                        <Avatar className="h-10 w-10 md:h-12 md:w-12">
                          <AvatarImage src={user.image || ""} />
                          <AvatarFallback>
                            <User className="h-5 w-5" />
                          </AvatarFallback>
                        </Avatar>
                        {user.isOnline && (
                          <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold truncate">{user.username || "No username"}</p>
                          {user.isBanned && (
                            <Badge variant="destructive" className="text-[10px]">BANNED</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground flex-wrap">
                          <span className="flex items-center gap-1">
                            <Star className="h-3 w-3 text-amber-400" />
                            {user.totalRating.toFixed(1)}
                          </span>
                          <span className="hidden sm:inline">Matches: {user.totalMatches}</span>
                          <span className="hidden sm:inline">Joined: {new Date(user.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 w-full sm:w-auto flex gap-2">
                      {user.isBanned ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 sm:flex-none text-green-600 border-green-600 hover:bg-green-600 hover:text-white"
                          disabled={banMutation.isPending}
                          onClick={() => banMutation.mutate({ userId: user.id, isBanned: false })}
                        >
                          <ShieldCheck className="h-4 w-4 mr-2" />
                          Unban
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 sm:flex-none text-destructive border-destructive hover:bg-destructive hover:text-white"
                          disabled={banMutation.isPending}
                          onClick={() => banMutation.mutate({ userId: user.id, isBanned: true })}
                        >
                          <ShieldBan className="h-4 w-4 mr-2" />
                          Ban
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive border-destructive/50 hover:bg-destructive hover:text-white"
                        disabled={deleteMutation.isPending}
                        onClick={() => setUserToDelete(user)}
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
