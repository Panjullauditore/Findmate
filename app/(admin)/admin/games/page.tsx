"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Gamepad2, Plus, Pencil, Trash2, X, Users, Trophy, ChevronDown, ChevronUp, Power,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";

interface GameRole {
  id: string;
  name: string;
}

interface GameRank {
  id: string;
  name: string;
  tierLevel: number;
}

interface GameData {
  id: string;
  name: string;
  slug: string;
  maxTeamSize: number;
  isActive: boolean;
  createdAt: string;
  roles: GameRole[];
  ranks: GameRank[];
  _count: { preferences: number };
}

export default function AdminGamesPage() {
  const queryClient = useQueryClient();
  const [expandedGame, setExpandedGame] = useState<string | null>(null);

  // Create game state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newMaxTeam, setNewMaxTeam] = useState(5);
  const [newRoles, setNewRoles] = useState("");
  const [newRanks, setNewRanks] = useState("");

  // Edit game state
  const [editGame, setEditGame] = useState<GameData | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editMaxTeam, setEditMaxTeam] = useState(5);
  const [editRoles, setEditRoles] = useState("");
  const [editRanks, setEditRanks] = useState("");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [gameToDelete, setGameToDelete] = useState<{ id: string, name: string } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-games"],
    queryFn: async () => {
      const res = await fetch("/api/admin/games");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/admin/games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          slug: newSlug,
          maxTeamSize: newMaxTeam,
          roles: newRoles.split(",").map((r) => r.trim()).filter(Boolean),
          ranks: newRanks.split(",").map((r) => r.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create game");
      return data;
    },
    onSuccess: () => {
      toast.success("Game created successfully!");
      queryClient.invalidateQueries({ queryKey: ["admin-games"] });
      resetCreateForm();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!editGame) return;
      const res = await fetch("/api/admin/games", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editGame.id,
          name: editName,
          slug: editSlug,
          maxTeamSize: editMaxTeam,
          roles: editRoles.split(",").map((r) => r.trim()).filter(Boolean),
          ranks: editRanks.split(",").map((r) => r.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update game");
      return data;
    },
    onSuccess: () => {
      toast.success("Game updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["admin-games"] });
      setEditDialogOpen(false);
      setEditGame(null);
    },
    onError: (err: any) => toast.error(err.message),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const res = await fetch("/api/admin/games", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isActive }),
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: (_, vars) => {
      toast.success(vars.isActive ? "Game activated." : "Game deactivated.");
      queryClient.invalidateQueries({ queryKey: ["admin-games"] });
    },
    onError: () => toast.error("Failed to update game status."),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch("/api/admin/games", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Game deleted permanently.");
      queryClient.invalidateQueries({ queryKey: ["admin-games"] });
    },
    onError: () => toast.error("Failed to delete game."),
  });

  const resetCreateForm = () => {
    setShowCreateForm(false);
    setNewName("");
    setNewSlug("");
    setNewMaxTeam(5);
    setNewRoles("");
    setNewRanks("");
  };

  const openEditDialog = (game: GameData) => {
    setEditGame(game);
    setEditName(game.name);
    setEditSlug(game.slug);
    setEditMaxTeam(game.maxTeamSize);
    setEditRoles(game.roles.map((r) => r.name).join(", "));
    setEditRanks(game.ranks.map((r) => r.name).join(", "));
    setEditDialogOpen(true);
  };

  const games: GameData[] = data?.data || [];
  const totalActiveGames = games.filter((g) => g.isActive).length;
  const totalRanksCount = games.reduce((acc, g) => acc + g.ranks.length, 0);
  const totalRolesCount = games.reduce((acc, g) => acc + g.roles.length, 0);

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 bg-muted/5 dark:bg-muted/10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Gamepad2 className="h-7 w-7 md:h-8 md:w-8 text-primary" />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Manage Games</h1>
            <p className="text-sm md:text-base text-muted-foreground">Add, configure, and manage titles available on the platform.</p>
          </div>
        </div>
        {!showCreateForm && (
          <Button onClick={() => setShowCreateForm(true)} className="shadow-md">
            <Plus className="h-4 w-4 mr-2" /> Add Game
          </Button>
        )}
      </div>

      {/* Stats Summary Grid */}
      <div className="grid gap-4 sm:grid-cols-3">
        {/* Active Games */}
        <Card className="relative overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(168,85,247,0.1)] hover:border-purple-500/30">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Active Games</p>
              <h3 className="text-2xl md:text-3xl font-black text-purple-500">{totalActiveGames} / {games.length}</h3>
            </div>
            <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500 border border-purple-500/20 shadow-inner">
              <Gamepad2 className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        {/* Total Ranks */}
        <Card className="relative overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(59,130,246,0.1)] hover:border-blue-500/30">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Ranks Configured</p>
              <h3 className="text-2xl md:text-3xl font-black text-blue-500">{totalRanksCount}</h3>
            </div>
            <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 border border-blue-500/20 shadow-inner">
              <Trophy className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        {/* Total Roles */}
        <Card className="relative overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(20,184,166,0.1)] hover:border-teal-500/30">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Playstyles / Roles</p>
              <h3 className="text-2xl md:text-3xl font-black text-teal-500">{totalRolesCount}</h3>
            </div>
            <div className="h-12 w-12 rounded-xl bg-teal-500/10 flex items-center justify-center text-teal-500 border border-teal-500/20 shadow-inner">
              <Users className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create Game Form */}
      {showCreateForm && (
        <Card className="border-primary/30 shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Create New Game</CardTitle>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={resetCreateForm}>
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Game Name</Label>
                <Input placeholder="e.g. League of Legends" value={newName} onChange={(e) => setNewName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input
                  placeholder="e.g. league-of-legends"
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Max Team Size</Label>
              <Input type="number" min={1} max={20} value={newMaxTeam} onChange={(e) => setNewMaxTeam(parseInt(e.target.value) || 5)} className="w-32" />
            </div>
            <div className="space-y-2">
              <Label>Roles <span className="text-muted-foreground text-xs">(comma-separated)</span></Label>
              <Input placeholder="e.g. Tank, Fighter, Mage, Support" value={newRoles} onChange={(e) => setNewRoles(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Ranks <span className="text-muted-foreground text-xs">(comma-separated, lowest to highest)</span></Label>
              <Input placeholder="e.g. Bronze, Silver, Gold, Platinum, Diamond" value={newRanks} onChange={(e) => setNewRanks(e.target.value)} />
            </div>
            <Button onClick={() => createMutation.mutate()} disabled={!newName || !newSlug || createMutation.isPending} className="w-full sm:w-auto">
              {createMutation.isPending ? "Creating..." : "Create Game"}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Games List */}
      <Card className="shadow-lg border-muted/30">
        <CardHeader>
          <CardTitle className="text-lg">Configured Game Titles</CardTitle>
        </CardHeader>
        <CardContent className="p-4 md:p-6">
          {isLoading ? (
            <div className="text-center py-20 text-muted-foreground text-sm flex flex-col items-center justify-center gap-2">
              <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              <span>Fetching platform games...</span>
            </div>
          ) : games.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <Gamepad2 className="mx-auto h-12 w-12 opacity-20 mb-4" />
              <p className="text-sm font-semibold">No games found.</p>
              <p className="text-xs mt-1">Add a game title to start configuring matching queues.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {games.map((game) => (
                <div
                  key={game.id}
                  className={`rounded-xl border transition-all duration-300 ${
                    game.isActive
                      ? "bg-muted/10 border-border hover:shadow-[0_0_15px_rgba(168,85,247,0.12)] hover:border-purple-500/30"
                      : "bg-destructive/5 border-destructive/20 opacity-70"
                  }`}
                >
                  {/* Game Header Row */}
                  <div className="flex items-center justify-between p-3 md:p-4">
                    <div
                      className="flex items-center gap-3 md:gap-4 min-w-0 flex-1 cursor-pointer"
                      onClick={() => setExpandedGame(expandedGame === game.id ? null : game.id)}
                    >
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
                        <Gamepad2 className="h-5 w-5 text-primary" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-sm md:text-base">{game.name}</p>
                          {!game.isActive && <Badge variant="destructive" className="text-[9px] px-1 py-0 h-4">INACTIVE</Badge>}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1 flex-wrap">
                          <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {game._count.preferences} players</span>
                          <span className="flex items-center gap-1"><Trophy className="h-3.5 w-3.5" /> {game.ranks.length} ranks</span>
                          <span>Max {game.maxTeamSize}v{game.maxTeamSize}</span>
                        </div>
                      </div>
                      <div className="p-1 rounded-full hover:bg-muted/80 mr-2 shrink-0">
                        {expandedGame === game.id ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-muted rounded-lg"
                        onClick={() => toggleActiveMutation.mutate({ id: game.id, isActive: !game.isActive })}
                        title={game.isActive ? "Deactivate" : "Activate"}
                      >
                        <Power className={`h-4 w-4 ${game.isActive ? "text-green-500 fill-green-500/20" : "text-muted-foreground"}`} />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted rounded-lg" onClick={() => openEditDialog(game)}>
                        <Pencil className="h-4 w-4 text-muted-foreground" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive rounded-lg"
                        disabled={deleteMutation.isPending}
                        onClick={() => setGameToDelete(game)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {expandedGame === game.id && (
                    <div className="px-4 pb-4 pt-0 border-t border-border/40 bg-muted/[0.03] rounded-b-xl">
                      <div className="grid gap-6 sm:grid-cols-2 pt-4">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1">
                            <span>Playstyle Roles ({game.roles.length})</span>
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {game.roles.length === 0 ? (
                              <span className="text-xs text-muted-foreground italic">No roles defined</span>
                            ) : (
                              game.roles.map((role) => (
                                <Badge key={role.id} variant="secondary" className="text-xs font-medium bg-muted/60 border border-muted/80">{role.name}</Badge>
                              ))
                            )}
                          </div>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1">
                            <span>Rank Hierarchy ({game.ranks.length})</span>
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {game.ranks.length === 0 ? (
                              <span className="text-xs text-muted-foreground italic">No ranks defined</span>
                            ) : (
                              game.ranks.map((rank) => (
                                <Badge key={rank.id} variant="outline" className="text-xs font-medium border-border/80 bg-background/50">
                                  <span className="text-muted-foreground/60 font-semibold mr-1">#{rank.tierLevel}</span> {rank.name}
                                </Badge>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 pt-3 border-t border-border/30 text-xs text-muted-foreground flex items-center gap-2 flex-wrap">
                        <span>Slug identifier:</span>
                        <code className="bg-muted px-2 py-0.5 rounded text-[10px] border border-muted-foreground/10">{game.slug}</code>
                        <span className="text-muted-foreground/30">•</span>
                        <span>Configured: {new Date(game.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Game Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Game Configuration</DialogTitle>
            <DialogDescription>Update the game metadata, roles, and rank hierarchy.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Game Name</Label>
                <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input value={editSlug} onChange={(e) => setEditSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Max Team Size</Label>
              <Input type="number" min={1} max={20} value={editMaxTeam} onChange={(e) => setEditMaxTeam(parseInt(e.target.value) || 5)} className="w-32" />
            </div>
            <div className="space-y-2">
              <Label>Roles <span className="text-muted-foreground text-xs">(comma-separated)</span></Label>
              <Input value={editRoles} onChange={(e) => setEditRoles(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Ranks <span className="text-muted-foreground text-xs">(comma-separated, lowest to highest)</span></Label>
              <Input value={editRanks} onChange={(e) => setEditRanks(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>Cancel</Button>
              <Button onClick={() => updateMutation.mutate()} disabled={!editName || !editSlug || updateMutation.isPending}>
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        isOpen={!!gameToDelete}
        onClose={() => setGameToDelete(null)}
        onConfirm={() => {
          if (gameToDelete) {
            deleteMutation.mutate(gameToDelete.id);
          }
        }}
        title="Delete Game permanently"
        description={`Delete "${gameToDelete?.name}"? This will also remove all related player preferences, roles, and ranks. This cannot be undone.`}
        confirmText="Delete"
        isDestructive
      />
    </div>
  );
}
