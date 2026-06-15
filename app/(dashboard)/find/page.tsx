"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useFilterStore } from "@/store/filterStore";
import { GameWithDetails, UserCard } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageSquare, Star, UserPlus, Search, LogIn, SlidersHorizontal, X, Sparkles, TrendingUp } from "lucide-react";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePresenceStore } from "@/store/presenceStore";
import { ReportModal } from "@/components/report-modal";

export default function FindPage() {
  const { data: session } = useSession();
  const filters = useFilterStore();
  const [searchQuery, setSearchQuery] = useState("");

  const isGuest = !session;

  const { data: gamesRes, isLoading: gamesLoading } = useQuery({
    queryKey: ["games"],
    queryFn: async () => {
      const res = await fetch("/api/games");
      return res.json();
    },
  });

  const games: GameWithDetails[] = gamesRes?.data || [];
  const selectedGame = games.find((g) => g.id === filters.gameId);

  const { data: prefsRes, isLoading: prefsLoading } = useQuery({
    queryKey: ["user-preferences"],
    queryFn: async () => {
      const res = await fetch("/api/users/preferences");
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !isGuest,
  });

  useEffect(() => {
    // Wait for games list to load
    if (games.length === 0) return;

    // If gameId is already set in the filter store, do nothing
    if (filters.gameId) return;

    if (isGuest) {
      filters.setGameId(games[0].id);
    } else {
      // Wait for preferences to finish loading before deciding
      if (prefsLoading) return;
      
      const userPrefs = prefsRes?.data || [];
      const mainPref = userPrefs.find((p: any) => p.isMainGame) || userPrefs[0];
      if (mainPref && mainPref.gameId) {
        filters.setGameId(mainPref.gameId);
      } else {
        filters.setGameId(games[0].id);
      }
    }
  }, [games, prefsRes, prefsLoading, isGuest, filters.gameId]);

  const { data: usersRes, isLoading: usersLoading } = useQuery({
    queryKey: [
      "users",
      filters.gameId,
      filters.rankId,
      filters.roleIds.join(","),
      filters.minRating,
      searchQuery,
    ],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.gameId) params.append("gameId", filters.gameId);
      if (filters.rankId) params.append("rankId", filters.rankId);
      if (filters.minRating) params.append("minRating", filters.minRating.toString());
      if (searchQuery) params.append("search", searchQuery);
      filters.roleIds.forEach((id) => params.append("roleIds[]", id));

      const res = await fetch(`/api/users/find?${params.toString()}`);
      return res.json();
    },
    enabled: !!filters.gameId,
  });

  const users: UserCard[] = usersRes?.data || [];

  // Recommendations
  const { data: recsRes } = useQuery({
    queryKey: ["recommendations"],
    queryFn: async () => {
      const res = await fetch("/api/users/recommendations");
      return res.json();
    },
  });

  const recommendations = recsRes?.data || [];
  const recType: string = recsRes?.type || "popular";

  // Count active filters
  const activeFilterCount = [
    filters.rankId,
    filters.roleIds.length > 0,
    filters.minRating > 0,
  ].filter(Boolean).length;

  // Filter panel content (shared between sidebar & sheet)
  const FilterContent = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium">Game</label>
        <select
          value={filters.gameId || ""}
          onChange={(e) => filters.setGameId(e.target.value)}
          disabled={gamesLoading}
          className="w-full h-9 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/50 disabled:opacity-50 dark:bg-input/30"
        >
          <option value="" disabled className="bg-background text-foreground">Select a game</option>
          {games.map((g) => (
            <option key={g.id} value={g.id} className="bg-background text-foreground">{g.name}</option>
          ))}
        </select>
      </div>

      {selectedGame && (
        <>
          <div className="space-y-2">
            <label className="text-sm font-medium">Rank</label>
            <select
              value={filters.rankId || "any"}
              onChange={(e) => filters.setRankId(e.target.value === "any" ? null : e.target.value)}
              className="w-full h-9 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/50 dark:bg-input/30"
            >
              <option value="any" className="bg-background text-foreground">Any Rank</option>
              {selectedGame.ranks.map((r) => (
                <option key={r.id} value={r.id} className="bg-background text-foreground">{r.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Roles</label>
            <div className="flex flex-wrap gap-2">
              {selectedGame.roles.map((role) => {
                const isSelected = filters.roleIds.includes(role.id);
                return (
                  <Badge
                    key={role.id}
                    variant={isSelected ? "default" : "outline"}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? "bg-primary" : "hover:bg-muted"
                    }`}
                    onClick={() => filters.toggleRole(role.id)}
                  >
                    {role.name}
                  </Badge>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-sm font-medium flex justify-between">
              <span>Minimum Rating</span>
              <span className="text-primary font-semibold">{filters.minRating.toFixed(1)} / 5.0</span>
            </label>
            <input
              type="range"
              min={0}
              max={5}
              step={0.5}
              value={filters.minRating}
              onChange={(e) => filters.setMinRating(parseFloat(e.target.value))}
              className="w-full h-1 bg-muted rounded-full appearance-none cursor-pointer accent-primary"
            />
          </div>
        </>
      )}

      <Button variant="outline" className="w-full" onClick={() => { filters.reset(); setSearchQuery(""); }}>
        Reset Filters
      </Button>
    </div>
  );

  return (
    <div className="p-4 md:p-8 space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 max-w-7xl mx-auto">
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Find Teammates</h1>
          <p className="text-muted-foreground">
            Discover players that match your playstyle and schedule.
          </p>
        </div>
        <div className="flex gap-2">
          {/* Search bar */}
          <div className="relative flex-1 sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by username..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 rounded-full bg-muted/50"
            />
          </div>
          {/* Mobile filter trigger */}
          <Dialog>
            <DialogTrigger
              render={
                <Button variant="outline" size="icon" className="lg:hidden shrink-0 relative">
                  <SlidersHorizontal className="h-4 w-4" />
                  {activeFilterCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-[10px] text-primary-foreground flex items-center justify-center font-bold">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              }
            />
            <DialogContent className="max-w-sm w-[calc(100%-2rem)] max-h-[85vh] p-6 rounded-xl flex flex-col gap-4">
              <DialogTitle className="text-lg font-semibold shrink-0">Filters</DialogTitle>
              <ScrollArea className="flex-1 pr-2 overflow-y-auto max-h-[60vh]">
                <div className="pb-2">
                  <FilterContent />
                </div>
              </ScrollArea>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Recommendations Section */}
      {recommendations.length > 0 && (
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 mb-3">
            {recType === "recommended" ? (
              <Sparkles className="h-5 w-5 text-primary" />
            ) : (
              <TrendingUp className="h-5 w-5 text-amber-500" />
            )}
            <h2 className="text-lg font-semibold">
              {recType === "recommended" ? "Recommended For You" : "Popular Players"}
            </h2>
            <span className="text-xs text-muted-foreground">
              {recType === "recommended" ? "Based on games you play" : "Top rated in the community"}
            </span>
          </div>
          <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex w-max gap-3 pb-4">
              {recommendations.map((user: any) => (
                <Link key={user.id} href={`/find?highlight=${user.id}`} className="shrink-0">
                  <div className="w-40 p-3 rounded-xl border bg-card hover:border-primary/50 transition-all hover:shadow-md cursor-pointer group">
                    <div className="flex flex-col items-center text-center gap-2">
                      <Avatar className="h-12 w-12 border-2 border-background group-hover:border-primary/30 transition-colors">
                        <AvatarImage src={user.image || ""} />
                        <AvatarFallback className="bg-primary/20 text-primary text-sm">
                          {user.username?.substring(0, 2).toUpperCase() || "?"}
                        </AvatarFallback>
                      </Avatar>
                      <p className="text-sm font-semibold truncate w-full">{user.username}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        <span className="font-medium text-foreground">{user.totalRating.toFixed(1)}</span>
                      </div>
                      {user.preferences?.[0]?.game && (
                        <Badge variant="secondary" className="text-[10px] truncate max-w-full">
                          {user.preferences[0].game.name}
                        </Badge>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <ScrollBar orientation="horizontal" className="h-1.5" />
          </ScrollArea>
        </div>
      )}

      <div className="grid lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
        {/* Filters Panel — desktop only */}
        <Card className="hidden lg:block lg:col-span-1 border-muted/50 shadow-sm h-fit">
          <CardHeader className="pb-4 border-b">
            <h2 className="font-semibold text-lg">Filters</h2>
          </CardHeader>
          <CardContent className="p-4">
            <FilterContent />
          </CardContent>
        </Card>

        {/* Results Grid */}
        <div className="lg:col-span-3 space-y-4 flex flex-col h-full">
          {!filters.gameId ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground border border-dashed rounded-xl p-12 text-center">
              Please select a game to start finding teammates
            </div>
          ) : usersLoading ? (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="animate-pulse h-[300px] border-muted/50 bg-muted/20" />
              ))}
            </div>
          ) : users.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground border border-dashed rounded-xl p-12 text-center">
              <span className="text-6xl mb-4">🏜️</span>
              <h3 className="text-xl font-semibold mb-2">No players found</h3>
              <p>Try adjusting your rank or role filters to see more results.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4 pb-20">
              {users.map((user) => (
                <UserCardComponent
                  key={user.id}
                  user={user}
                  gameId={filters.gameId!}
                  isGuest={isGuest}
                  isCurrentUser={user.id === session?.user?.id}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function UserCardComponent({
  user,
  gameId,
  isGuest,
  isCurrentUser,
}: {
  user: UserCard;
  gameId: string;
  isGuest: boolean;
  isCurrentUser: boolean;
}) {
  const pref = user.preferences.find((p) => p.game.id === gameId);
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const queryClient = useQueryClient();
  const onlineUsers = usePresenceStore((s) => s.onlineUsers);
  const isOnline = onlineUsers.has(user.id);

  const handleAdd = async () => {
    if (isGuest) {
      router.push("/login?callbackUrl=/find");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch("/api/friend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiverId: user.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      toast.success(`Friend request sent to ${user.username}!`);
      queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch (error: any) {
      toast.error(error.message || "Failed to send request");
    } finally {
      setAdding(false);
    }
  };

  const handleChat = () => {
    if (isGuest) {
      router.push("/login?callbackUrl=/chat");
      return;
    }
    router.push(`/chat?user=${user.id}`);
  };

  return (
    <Card className="flex flex-col overflow-hidden hover:border-primary/50 transition-colors bg-gradient-to-b from-background to-muted/10 shadow-sm">
      <CardHeader className="p-4 pb-0 flex flex-row items-start gap-4">
        <div className="relative">
          <Avatar className="h-16 w-16 border-2 border-background">
            <AvatarImage src={user.image || ""} />
            <AvatarFallback className="bg-primary/20 text-primary text-xl">
              {user.username?.substring(0, 2).toUpperCase() || "?"}
            </AvatarFallback>
          </Avatar>
          {isOnline && (
            <span className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-background rounded-full z-10" />
          )}
        </div>
        <div className="flex-1 overflow-hidden pt-1">
          <h3 className="text-lg font-bold truncate">{user.username}</h3>
          <div className="flex items-center text-sm text-muted-foreground gap-1 mt-1">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="font-medium text-foreground">{user.totalRating.toFixed(1)}</span>
          </div>
        </div>
        {!isCurrentUser && !isGuest && (
          <div className="ml-auto -mt-2 -mr-2">
            <ReportModal reportedId={user.id} reportedName={user.username!} />
          </div>
        )}
      </CardHeader>
      
      <CardContent className="p-4 flex-1">
        {user.bio ? (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4 h-10">&quot;{user.bio}&quot;</p>
        ) : (
          <p className="text-sm text-muted-foreground italic mb-4 h-10">No bio provided.</p>
        )}
        
        {pref && (
          <div className="space-y-3 bg-muted/30 p-3 rounded-lg border">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Rank</span>
              <Badge variant="secondary" className="font-semibold text-primary">
                {pref.rank?.name || "Unranked"}
              </Badge>
            </div>
            <div>
              <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider block mb-1.5">Roles</span>
              <ScrollArea className="w-full whitespace-nowrap">
                <div className="flex w-max space-x-1.5 pb-2">
                  {pref.roles.length > 0 ? (
                    pref.roles.map((r) => (
                      <Badge key={r.id} variant="outline" className="bg-background">
                        {r.name}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground">Any Role</span>
                  )}
                </div>
                <ScrollBar orientation="horizontal" className="h-1.5" />
              </ScrollArea>
            </div>
          </div>
        )}
      </CardContent>
      
      <CardFooter className="p-4 pt-0 gap-2 flex flex-col sm:flex-row w-full">
        {isCurrentUser ? (
          <Button className="w-full flex-1" variant="outline" disabled>
            This is You
          </Button>
        ) : isGuest ? (
          <>
            <Button className="w-full sm:flex-1" variant="default" onClick={handleAdd}>
              <LogIn className="h-4 w-4 mr-2" />Login to Add
            </Button>
            <Button className="w-full sm:flex-1" variant="outline" onClick={handleChat}>
              <MessageSquare className="h-4 w-4 mr-2" /> Chat
            </Button>
          </>
        ) : (
          <>
            {user.friendshipStatus === "ACCEPTED" ? (
              <>
                <Button className="w-full sm:flex-1" variant="outline" disabled>
                  Friends
                </Button>
                <Button className="w-full sm:flex-1 bg-[#a855f7] hover:bg-[#9333ea] text-white border-0" onClick={handleChat}>
                  <MessageSquare className="h-4 w-4 mr-2" /> Chat
                </Button>
              </>
            ) : user.friendshipStatus === "PENDING" ? (
              <Button className="w-full flex-1" variant="outline" disabled>
                Pending
              </Button>
            ) : (
              <Button className="w-full flex-1" variant="default" onClick={handleAdd} disabled={adding}>
                <UserPlus className="h-4 w-4 mr-2" /> {adding ? "Adding..." : "Add"}
              </Button>
            )}
          </>
        )}
      </CardFooter>
    </Card>
  );
}
