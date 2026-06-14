"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { usePusherNotifications } from "@/hooks/use-pusher";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bell, Check, X, User, UserPlus, MessageSquare, Star } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useNotificationStore } from "@/store/notificationStore";
import { toast } from "sonner";

interface FriendRequest {
  id: string;
  senderId: string;
  status: string;
  createdAt: string;
  sender: {
    id: string;
    username: string;
    image: string | null;
  };
}

export default function NotificationsPage() {
  const { data: session } = useSession();
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [liveAlerts, setLiveAlerts] = useState<{ message: string; type: string; time: Date }[]>([]);
  const resetNotifications = useNotificationStore((s) => s.reset);

  // Reset notification count when visiting this page
  useEffect(() => {
    resetNotifications();
  }, [resetNotifications]);

  const { data: requestsRes, refetch } = useQuery({
    queryKey: ["friend-requests"],
    queryFn: async () => {
      const res = await fetch("/api/friend/requests");
      return res.json();
    },
  });

  useEffect(() => {
    if (requestsRes?.data) {
      setRequests(requestsRes.data);
      // Show existing friend requests as initial alerts
      if (requestsRes.data.length > 0 && liveAlerts.length === 0) {
        const initialAlerts = requestsRes.data.map((req: FriendRequest) => ({
          message: `${req.sender.username} sent you a friend request!`,
          type: "FRIEND_REQUEST",
          time: new Date(req.createdAt),
        }));
        setLiveAlerts(initialAlerts);
      }
    }
  }, [requestsRes]);

  usePusherNotifications(session?.user?.id as string, (notif) => {
    setLiveAlerts((prev) => [
      { message: notif.message, type: notif.type, time: new Date() },
      ...prev.slice(0, 9),
    ]);
    if (notif.type === "FRIEND_REQUEST") {
      refetch();
    }
    // Reset count since user is on notifications page
    resetNotifications();
  });

  const handleAction = async (requestId: string, action: "ACCEPTED" | "REJECTED", senderUsername?: string) => {
    try {
      const res = await fetch("/api/friend/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, action }),
      });
      if (res.ok) {
        setRequests((prev) => prev.filter((r) => r.id !== requestId));
        const actionText = action === "ACCEPTED" ? "accepted" : "rejected";
        toast.success(`Friend request ${actionText}!`);
        // Update live alerts
        setLiveAlerts((prev) => [
          {
            message: senderUsername
              ? `You ${actionText} ${senderUsername}'s friend request.`
              : `You ${actionText} a friend request.`,
            type: "ACTION",
            time: new Date(),
          },
          ...prev.slice(0, 9),
        ]);
        resetNotifications();
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to process request.");
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "FRIEND_REQUEST":
        return <UserPlus className="h-4 w-4 text-blue-400 shrink-0" />;
      case "FRIEND_ACCEPTED":
        return <Check className="h-4 w-4 text-green-400 shrink-0" />;
      case "MESSAGE":
        return <MessageSquare className="h-4 w-4 text-purple-400 shrink-0" />;
      case "REVIEW":
        return <Star className="h-4 w-4 text-amber-400 shrink-0" />;
      default:
        return <Bell className="h-4 w-4 text-primary shrink-0" />;
    }
  };

  const formatTimeAgo = (date: Date) => {
    const diff = Date.now() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Bell className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground">Manage your incoming requests and alerts.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Friend Requests
              {requests.length > 0 && (
                <span className="h-5 min-w-5 px-1.5 flex items-center justify-center text-[11px] font-bold text-white bg-red-500 rounded-full">
                  {requests.length}
                </span>
              )}
            </CardTitle>
            <CardDescription>Players who want to connect with you.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {requests.length === 0 ? (
              <div className="text-center p-8 text-muted-foreground border border-dashed rounded-lg">
                No pending requests.
              </div>
            ) : (
              requests.map((req) => (
                <div key={req.id} className="flex items-center justify-between p-3 border rounded-xl bg-muted/20">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      {req.sender.image && <AvatarImage src={req.sender.image} />}
                      <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{req.sender.username}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(req.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="icon" variant="default" className="h-8 w-8 rounded-full" onClick={() => handleAction(req.id, "ACCEPTED", req.sender.username)}>
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="outline" className="h-8 w-8 rounded-full hover:bg-destructive hover:text-white" onClick={() => handleAction(req.id, "REJECTED", req.sender.username)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Live Alerts (Real-time)
              {liveAlerts.length > 0 && (
                <span className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
              )}
            </CardTitle>
            <CardDescription>Recent activity broadcasted right now.</CardDescription>
          </CardHeader>
          <CardContent>
            {liveAlerts.length === 0 ? (
              <div className="text-center p-8 text-muted-foreground border border-dashed rounded-lg bg-background">
                No notifications yet.
                <br />
                <span className="text-xs opacity-50 block mt-2">(Powered by Pusher)</span>
              </div>
            ) : (
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {liveAlerts.map((alert, i) => (
                  <div
                    key={i}
                    className="p-3 bg-primary/5 border border-primary/10 rounded-lg text-sm flex items-center gap-3 animate-in slide-in-from-right-4"
                  >
                    {getAlertIcon(alert.type)}
                    <span className="flex-1">{alert.message}</span>
                    <span className="text-[10px] text-muted-foreground shrink-0">
                      {formatTimeAgo(alert.time)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
