"use client";

import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { Star, UserPlus, MessageSquare, Ban, BadgeCheck } from "lucide-react";
import { ReportModal } from "@/components/report-modal";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";

interface UserHoverCardProps {
  userId: string;
  username: string;
  image?: string | null;
  role?: string;
  children: React.ReactNode;
}

export function UserHoverCard({ userId, username, image, role, children }: UserHoverCardProps) {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [showConfirmBan, setShowConfirmBan] = useState(false);
  const [isBanning, setIsBanning] = useState(false);
  const queryClient = useQueryClient();

  const { data: profileRes, isLoading } = useQuery({
    queryKey: ["public-profile", userId],
    queryFn: async () => {
      const res = await fetch(`/api/users/${userId}/public-profile`);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
    enabled: isOpen,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const profile = profileRes?.data;
  const isTargetAdmin = role === "ADMIN" || profile?.role === "ADMIN";
  const currentUserIsAdmin = session?.user?.role === "ADMIN";
  const isMe = userId === session?.user?.id;

  const executeBan = async () => {
    setIsBanning(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, isBanned: true })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to ban user");
      toast.success(`${username} has been banned.`);
      setIsOpen(false);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsBanning(false);
    }
  };

  const handleAddFriend = async () => {
    try {
      const res = await fetch("/api/friend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiverId: userId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to add friend");
      toast.success("Friend request sent!");
      queryClient.invalidateQueries({ queryKey: ["public-profile", userId] });
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkIsMobile();
    window.addEventListener("resize", checkIsMobile);
    return () => window.removeEventListener("resize", checkIsMobile);
  }, []);

  const renderCardContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-4">
          <div className="flex gap-4">
            <Skeleton className="h-16 w-16 rounded-full" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      );
    }

    if (!profile) {
      return <div className="text-sm text-center text-zinc-500 py-4">Failed to load profile</div>;
    }

    return (
      <div className="flex flex-col text-left">
        {/* Header: Avatar, Info, Report */}
        <div className="flex gap-4 items-start relative">
          <Avatar className="h-16 w-16 border-2 border-zinc-800">
            <AvatarImage src={image || profile.image || ""} />
            <AvatarFallback className="bg-purple-900/50 text-purple-200 text-lg">
              {username.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col pt-1">
            <h3 className="font-bold text-lg flex items-center gap-1.5">
              <span className={profile.role === "ADMIN" ? "bg-gradient-to-r from-purple-400 via-fuchsia-300 to-purple-500 bg-clip-text text-transparent animate-text-shine" : "text-zinc-100"}>
                {username}
              </span>
              {profile.role === "ADMIN" && (
                <span title="Verified Admin" className="flex shrink-0">
                  <BadgeCheck className="h-5 w-5 text-white fill-blue-500" />
                </span>
              )}
            </h3>
            <div className="flex items-center gap-1.5 text-sm mt-0.5">
              <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
              <span className="font-semibold text-zinc-200">{profile.totalRating.toFixed(1)}</span>
            </div>
          </div>
          
          {!isMe && !isTargetAdmin && !currentUserIsAdmin && (
            <div className="absolute top-0 right-0">
              <ReportModal reportedId={userId} reportedName={username} />
            </div>
          )}
        </div>

        {/* Bio */}
        <p className="mt-4 text-sm text-zinc-400 italic">
          {profile.bio || "No bio provided."}
        </p>

        {/* Game Info Box */}
        <div className="mt-4 p-3 rounded-lg border border-zinc-800 bg-zinc-900/50 flex flex-col gap-3">
          {profile.preferences && profile.preferences.length > 0 ? (
            <>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold tracking-widest text-zinc-500 uppercase">Rank</span>
                {profile.preferences[0].rank ? (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30">
                    {profile.preferences[0].rank.name}
                  </span>
                ) : (
                  <span className="text-xs text-zinc-600">Unranked</span>
                )}
              </div>
              <div className="flex items-start gap-3">
                <span className="text-xs font-bold tracking-widest text-zinc-500 uppercase mt-1">Roles</span>
                <div className="flex flex-wrap gap-1.5">
                  {profile.preferences[0].roles && profile.preferences[0].roles.length > 0 ? (
                    profile.preferences[0].roles.map((r: any) => (
                      <span key={r.role.id} className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700">
                        {r.role.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-zinc-600">No roles</span>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="text-xs text-zinc-500 italic text-center py-2">No game preferences set</div>
          )}
        </div>

        {/* Actions */}
        {!isMe && (!isTargetAdmin || currentUserIsAdmin) && (
          <div className="flex gap-2 mt-4 pt-4 border-t border-zinc-800/50">
            {currentUserIsAdmin ? (
              <>
                <Button 
                  onClick={() => setShowConfirmBan(true)} 
                  variant="destructive"
                  className="flex-1 font-medium border-0"
                  disabled={isBanning}
                >
                  <Ban className="h-4 w-4 mr-2" /> {isBanning ? "Banning..." : "Ban User"}
                </Button>
                <Link 
                  href={`/admin/inbox?user=${userId}`} 
                  className="flex-1 inline-flex items-center justify-center rounded-md text-sm h-10 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-medium border-0"
                >
                  <MessageSquare className="h-4 w-4 mr-2" /> Chat
                </Link>
              </>
            ) : (
              <>
                {profile.friendshipStatus === "ACCEPTED" ? (
                  <>
                    <Button 
                      disabled
                      className="flex-1 bg-zinc-850 text-zinc-400 font-medium border border-zinc-800 cursor-not-allowed opacity-80"
                    >
                      Friends
                    </Button>
                    <Link 
                      href={`/chat?user=${userId}`} 
                      className="flex-1 inline-flex items-center justify-center rounded-md text-sm h-10 px-4 py-2 bg-[#a855f7] hover:bg-[#9333ea] text-white font-medium border-0"
                    >
                      <MessageSquare className="h-4 w-4 mr-2" /> Chat
                    </Link>
                  </>
                ) : profile.friendshipStatus === "PENDING" ? (
                  <Button 
                    disabled
                    className="flex-1 bg-zinc-850 text-zinc-400 font-medium border border-zinc-800 cursor-not-allowed opacity-80"
                  >
                    Pending
                  </Button>
                ) : (
                  <Button 
                    onClick={handleAddFriend} 
                    className="flex-1 bg-[#a855f7] hover:bg-[#9333ea] text-white font-medium border-0"
                  >
                    <UserPlus className="h-4 w-4 mr-2" /> Add
                  </Button>
                )}
              </>
            )}
          </div>
        )}
        <ConfirmDialog
          isOpen={showConfirmBan}
          onClose={() => setShowConfirmBan(false)}
          onConfirm={executeBan}
          title="Ban User"
          description={`Are you sure you want to ban ${username}?`}
          confirmText="Ban"
          isDestructive
        />
      </div>
    );
  };

  if (isMobile) {
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger nativeButton={false} render={<div className="cursor-pointer">{children}</div>} />
        <DialogContent className="max-w-sm w-[calc(100%-2rem)] p-5 border-zinc-800 bg-zinc-950 shadow-xl rounded-xl z-50">
          <DialogTitle className="sr-only">User Profile: {username}</DialogTitle>
          {renderCardContent()}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <HoverCard open={isOpen} onOpenChange={setIsOpen}>
      <HoverCardTrigger render={<div className="cursor-pointer">{children}</div>} />
      <HoverCardContent side="top" align="start" className="w-80 p-4 border-zinc-800 bg-zinc-950 shadow-xl rounded-xl z-50">
        {renderCardContent()}
      </HoverCardContent>
    </HoverCard>
  );
}
