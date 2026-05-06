"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { pusherClient } from "@/lib/pusher-client";
import { usePresenceStore } from "@/store/presenceStore";

export function PresenceProvider() {
  const { status } = useSession();
  const setOnlineUsers = usePresenceStore(s => s.setOnlineUsers);
  const addOnlineUser = usePresenceStore(s => s.addOnlineUser);
  const removeOnlineUser = usePresenceStore(s => s.removeOnlineUser);

  useEffect(() => {
    if (status !== "authenticated") return;

    // Use presence channels (must start with "presence-")
    const channelName = "presence-findmate";
    const channel = pusherClient.subscribe(channelName);

    channel.bind("pusher:subscription_succeeded", (members: any) => {
      setOnlineUsers(Object.keys(members.members));
    });

    channel.bind("pusher:member_added", (member: any) => {
      addOnlineUser(member.id);
    });

    channel.bind("pusher:member_removed", (member: any) => {
      removeOnlineUser(member.id);
    });

    return () => {
      channel.unbind_all();
      pusherClient.unsubscribe(channelName);
    };
  }, [status, setOnlineUsers, addOnlineUser, removeOnlineUser]);

  return null;
}
