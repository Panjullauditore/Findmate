"use client";

import { useSession, signOut } from "next-auth/react";
import { useEffect, useRef } from "react";
import { pusherClient } from "@/lib/pusher-client";
import { toast } from "sonner";
import { useRouter, usePathname } from "next/navigation";
import { useNotificationStore } from "@/store/notificationStore";
import { useChatStore } from "@/store/chatStore";

export function GlobalPusher() {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  // Fetch initial unread count (pending friend requests)
  useEffect(() => {
    if (!session?.user?.id) return;

    async function fetchUnread() {
      try {
        const res = await fetch("/api/friend/requests");
        const data = await res.json();
        if (data.success && data.data) {
          useNotificationStore.getState().setCount(data.data.length);
        }
      } catch {}
    }

    fetchUnread();
  }, [session?.user?.id]);

  useEffect(() => {
    if (!session?.user?.id) return;

    const channelName = `user-${session.user.id}`;
    const channel = pusherClient.subscribe(channelName);

    console.log(`[GlobalPusher] Subscribed to ${channelName}`);

    const handleNotification = (notif: any) => {
      console.log("[GlobalPusher] Received notification:", notif);

      switch (notif.type) {
        case "FRIEND_REQUEST":
          useNotificationStore.getState().increment();
          toast("New Friend Request", {
            description: notif.message,
            action: {
              label: "View",
              onClick: () => router.push("/notifications"),
            },
          });
          break;
        case "FRIEND_ACCEPTED":
          useNotificationStore.getState().increment();
          toast.success("Friend Request Accepted", {
            description: notif.message,
            action: {
              label: "Chat",
              onClick: () => router.push("/chat"),
            },
          });
          break;
        case "MESSAGE":
          // Only increment chat badge, NOT notification badge
          if (!pathnameRef.current.includes("/chat")) {
            useChatStore.getState().increment();
            toast("New Message", {
              description: notif.message,
              action: {
                label: "Reply",
                onClick: () => router.push("/chat"),
              },
            });
          }
          break;
        case "REVIEW":
          useNotificationStore.getState().increment();
          toast.success("New Review Received", {
            description: notif.message,
            action: {
              label: "Profile",
              onClick: () => router.push("/profile"),
            },
          });
          break;
        case "BAN":
        case "DELETE":
          toast.error(notif.message || "Your session has expired.");
          setTimeout(() => {
            signOut({ callbackUrl: "/login" });
          }, 1500);
          break;
        default:
          useNotificationStore.getState().increment();
          toast("Notification", { description: notif.message || "You have a new update." });
      }
    };

    channel.bind("new-notification", handleNotification);

    return () => {
      channel.unbind("new-notification", handleNotification);
      pusherClient.unsubscribe(channelName);
    };
  }, [session?.user?.id, router]);

  return null;
}
