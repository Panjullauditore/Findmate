"use client";

import { useState, useEffect, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, X, Star, Gamepad2 } from "lucide-react";
import { toast } from "sonner";
import { UploadButton } from "@/utils/uploadthing";

interface GameData {
  id: string;
  name: string;
  slug: string;
  roles: { id: string; name: string }[];
  ranks: { id: string; name: string; tierLevel: number }[];
}

interface UserPref {
  id: string;
  gameId: string;
  isMainGame: boolean;
  game: { id: string; name: string; slug: string };
  rank: { id: string; name: string } | null;
  roles: { role: { id: string; name: string } }[];
}

interface ReviewData {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer: {
    id: string;
    username: string;
    image: string | null;
  };
  game: {
    id: string;
    name: string;
  };
}

export default function ProfilePage() {
  const { data: session, update } = useSession();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [bio, setBio] = useState("");
  const [username, setUsername] = useState("");
  const [lastUsernameChangeAt, setLastUsernameChangeAt] = useState<Date | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Add game form state
  const [showAddGame, setShowAddGame] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState("");
  const [selectedRankId, setSelectedRankId] = useState("");
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [isMainGame, setIsMainGame] = useState(false);

  // Delete account state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (session?.user?.image) setImagePreview(session.user.image);
  }, [session?.user?.image]);

  const { data: gamesRes } = useQuery({
    queryKey: ["games"],
    queryFn: async () => {
      const res = await fetch("/api/games");
      return res.json();
    },
  });

  const { data: prefsRes } = useQuery({
    queryKey: ["user-preferences"],
    queryFn: async () => {
      const res = await fetch("/api/users/preferences");
      return res.json();
    },
  });

  const { data: reviewsRes } = useQuery({
    queryKey: ["user-reviews"],
    queryFn: async () => {
      const res = await fetch("/api/reviews");
      return res.json();
    },
  });

  const games: GameData[] = gamesRes?.data || [];
  const preferences: UserPref[] = prefsRes?.data || [];
  const reviews: ReviewData[] = reviewsRes?.data || [];
  const selectedGame = games.find((g) => g.id === selectedGameId);

  // Filter out games already added
  const availableGames = games.filter((g) => !preferences.some((p) => p.gameId === g.id));

  const savePrefMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/users/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId: selectedGameId,
          rankId: selectedRankId || null,
          roleIds: selectedRoleIds,
          isMainGame,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Game added to your profile!");
      queryClient.invalidateQueries({ queryKey: ["user-preferences"] });
      setShowAddGame(false);
      setSelectedGameId("");
      setSelectedRankId("");
      setSelectedRoleIds([]);
      setIsMainGame(false);
    },
    onError: () => toast.error("Failed to add game"),
  });

  const deletePrefMutation = useMutation({
    mutationFn: async (gameId: string) => {
      const res = await fetch("/api/users/preferences", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId }),
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Game removed from your profile.");
      queryClient.invalidateQueries({ queryKey: ["user-preferences"] });
    },
    onError: () => toast.error("Failed to remove game"),
  });

  // Fetch profile data (bio + image) from DB
  useEffect(() => {
    async function fetchProfile() {
      if (session?.user?.id) {
        try {
          const res = await fetch('/api/users/profile');
          const data = await res.json();
          if (data.success && data.data) {
            if (data.data.bio) setBio(data.data.bio);
            if (data.data.image) setImagePreview(data.data.image);
            if (data.data.username) setUsername(data.data.username);
            if (data.data.lastUsernameChangeAt) setLastUsernameChangeAt(new Date(data.data.lastUsernameChangeAt));
          }
        } catch {}
      }
    }
    fetchProfile();
  }, [session?.user?.id]);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/users/profile', {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bio, image: imagePreview, username })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to save profile");

      await update({ image: imagePreview, username });
      if (session?.user?.username !== username) {
        setLastUsernameChangeAt(new Date());
      }
      toast.success("Profile updated successfully!");
    } catch (error: any) {
      toast.error(error.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const toggleRole = (roleId: string) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId]
    );
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch('/api/users/profile', { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to delete account");
      
      toast.success("Account deleted permanently.");
      signOut({ callbackUrl: "/login" });
    } catch (e: any) {
      toast.error(e.message || "Failed to delete account");
      setIsDeleting(false);
    }
  };

  if (!session) return null;

  const daysSinceChange = lastUsernameChangeAt 
    ? (Date.now() - lastUsernameChangeAt.getTime()) / (1000 * 60 * 60 * 24) 
    : 15;
  const canChangeUsername = daysSinceChange >= 14;

  return (
    <div className="p-4 md:p-8 pb-16 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Profile Settings</h1>
        <p className="text-muted-foreground">Manage your account details and gaming preferences.</p>
      </div>

      {/* Public Profile Card */}
      <Card>
        <CardHeader>
          <CardTitle>Public Profile</CardTitle>
          <CardDescription>This is how other users will see you.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <Avatar className="w-24 h-24 border">
              {imagePreview && <AvatarImage src={imagePreview} />}
              <AvatarFallback className="text-2xl">{session.user?.username?.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="space-y-2 flex-1 w-full flex flex-col">
              <Label htmlFor="avatar-upload">Avatar</Label>
              <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                <div className="border border-input rounded-md flex items-center justify-center p-2 bg-muted/30">
                  <UploadButton
                    endpoint="profileImage"
                    onClientUploadComplete={async (res) => {
                      if (res && res[0]) {
                        const imageUrl = res[0].url;
                        setImagePreview(imageUrl);
                        // Auto-save image to database immediately
                        try {
                          await fetch('/api/users/profile', {
                            method: 'POST',
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ image: imageUrl })
                          });
                          await update({ image: imageUrl });
                          toast.success("Profile photo updated!");
                        } catch {
                          toast.error("Image uploaded but failed to save.");
                        }
                      }
                    }}
                    onUploadError={(error: Error) => {
                      toast.error(`ERROR! ${error.message}`);
                    }}
                    appearance={{
                      button: "bg-purple-600 text-white text-sm font-medium h-9 px-4 py-2 hover:bg-purple-700 focus:ring-2 focus:ring-purple-500",
                      container: "w-max flex-row",
                      allowedContent: "hidden"
                    }}
                  />
                </div>
                <Button variant="secondary" onClick={async () => {
                  setImagePreview(null);
                  try {
                    await fetch('/api/users/profile', {
                      method: 'POST',
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ image: null })
                    });
                    await update({ image: null });
                    toast.success("Profile photo removed.");
                  } catch {}
                }}>Remove</Button>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="grid gap-2">
              <div className="flex justify-between items-end">
                <Label htmlFor="username">Username</Label>
                {lastUsernameChangeAt && !canChangeUsername && (
                  <span className="text-[10px] text-destructive tracking-widest font-medium uppercase">
                    Locked ({Math.ceil(14 - daysSinceChange)} days left)
                  </span>
                )}
              </div>
              <Input 
                id="username" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                disabled={!canChangeUsername || loading} 
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea id="bio" placeholder="Tell others about your playstyle..." value={bio} onChange={(e) => setBio(e.target.value)} className="resize-none" rows={4} />
            </div>
          </div>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </CardContent>
      </Card>

      {/* Gaming Preferences */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Gaming Preferences</CardTitle>
            <CardDescription>Setup the games you play to be found by others.</CardDescription>
          </div>
          {!showAddGame && availableGames.length > 0 && (
            <Button onClick={() => setShowAddGame(true)} size="sm">
              <Plus className="h-4 w-4 mr-2" /> Add Game
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add Game Form */}
          {showAddGame && (
            <div className="p-4 border rounded-xl bg-muted/20 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm">Add a New Game</h3>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setShowAddGame(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label className="text-xs">Game</Label>
                  <select
                    value={selectedGameId}
                    onChange={(e) => { setSelectedGameId(e.target.value); setSelectedRankId(""); setSelectedRoleIds([]); }}
                    className="w-full h-9 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/50 dark:bg-input/30"
                  >
                    <option value="" disabled className="bg-background text-foreground">Select a game</option>
                    {availableGames.map((g) => (
                      <option key={g.id} value={g.id} className="bg-background text-foreground">{g.name}</option>
                    ))}
                  </select>
                </div>

                {selectedGame && (
                  <>
                    <div className="space-y-1">
                      <Label className="text-xs">Rank</Label>
                      <select
                        value={selectedRankId}
                        onChange={(e) => setSelectedRankId(e.target.value)}
                        className="w-full h-9 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/50 dark:bg-input/30"
                      >
                        <option value="" disabled className="bg-background text-foreground">Select your rank</option>
                        {selectedGame.ranks.map((r) => (
                          <option key={r.id} value={r.id} className="bg-background text-foreground">{r.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs">Roles</Label>
                      <div className="flex flex-wrap gap-2">
                        {selectedGame.roles.map((role) => (
                          <Badge
                            key={role.id}
                            variant={selectedRoleIds.includes(role.id) ? "default" : "outline"}
                            className="cursor-pointer"
                            onClick={() => toggleRole(role.id)}
                          >
                            {role.name}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <input type="checkbox" id="main-game" checked={isMainGame} onChange={(e) => setIsMainGame(e.target.checked)} className="rounded" />
                      <Label htmlFor="main-game" className="text-xs cursor-pointer">Set as main game</Label>
                    </div>
                  </>
                )}

                <Button onClick={() => savePrefMutation.mutate()} disabled={!selectedGameId || savePrefMutation.isPending} className="w-full">
                  {savePrefMutation.isPending ? "Saving..." : "Save Game Preference"}
                </Button>
              </div>
            </div>
          )}

          {/* Existing Preferences */}
          {preferences.length === 0 && !showAddGame ? (
            <div className="border border-dashed rounded-lg p-10 flex flex-col items-center justify-center text-muted-foreground text-center">
              <Gamepad2 className="h-10 w-10 mb-4 opacity-50" />
              <p>You haven&apos;t added any games to your profile yet.</p>
              <Button variant="outline" className="mt-4" onClick={() => setShowAddGame(true)}>
                <Plus className="h-4 w-4 mr-2" /> Add a Game
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {preferences.map((pref) => (
                <div key={pref.id} className="flex items-center justify-between p-4 rounded-xl border bg-muted/10">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Gamepad2 className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-sm">{pref.game.name}</p>
                        {pref.isMainGame && (
                          <Badge className="text-[9px] h-4 px-1 bg-amber-500/10 text-amber-500 border-amber-500/20">
                            <Star className="h-2.5 w-2.5 mr-0.5" /> MAIN
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        {pref.rank && <Badge variant="secondary" className="text-[10px] shrink-0">{pref.rank.name}</Badge>}
                        {pref.roles.map((r) => (
                          <Badge key={r.role.id} variant="outline" className="text-[10px] shrink-0">{r.role.name}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                    onClick={() => deletePrefMutation.mutate(pref.gameId)}
                    disabled={deletePrefMutation.isPending}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Your Received Reviews */}
      <Card>
        <CardHeader>
          <CardTitle>Your Received Reviews</CardTitle>
          <CardDescription>See what other players are saying about you.</CardDescription>
        </CardHeader>
        <CardContent>
          {reviews.length === 0 ? (
            <div className="border border-dashed rounded-lg p-10 flex flex-col items-center justify-center text-muted-foreground text-center">
              <Star className="h-10 w-10 mb-4 opacity-50" />
              <p>You haven&apos;t received any reviews yet.</p>
              <p className="text-sm">Play with others and ask them to leave a review!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="p-4 rounded-xl border bg-muted/10 space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={review.reviewer.image || ""} />
                        <AvatarFallback>{review.reviewer.username?.charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-sm">{review.reviewer.username}</p>
                        <p className="text-xs text-muted-foreground">in {review.game.name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 bg-amber-500/10 text-amber-500 px-2 py-1 rounded-md">
                      <Star className="h-3 w-3 fill-amber-500" />
                      <span className="font-bold text-xs">{review.rating}</span>
                    </div>
                  </div>
                  {review.comment && (
                    <div className="pl-11 text-sm">
                      &quot;{review.comment}&quot;
                    </div>
                  )}
                  <div className="pl-11 text-[10px] text-muted-foreground">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
          <CardDescription>Permanently remove your account and all associated data.</CardDescription>
        </CardHeader>
        <CardContent>
          {!showDeleteConfirm ? (
            <Button variant="destructive" onClick={() => setShowDeleteConfirm(true)}>
              Delete Account
            </Button>
          ) : (
            <div className="space-y-4 border border-destructive/20 bg-destructive/5 p-4 rounded-md">
              <p className="text-sm font-medium text-destructive">
                Are you absolutely sure? This action cannot be undone. All your messages, matches, and data will be permanently deleted.
              </p>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setShowDeleteConfirm(false)} disabled={isDeleting}>
                  Cancel
                </Button>
                <Button variant="destructive" onClick={handleDeleteAccount} disabled={isDeleting}>
                  {isDeleting ? "Deleting..." : "Yes, Delete My Account"}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
