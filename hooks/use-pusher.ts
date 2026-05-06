import { useEffect, useRef } from "react";
import { pusherClient } from "@/lib/pusher-client";

export function usePusherChat(chatChannelId: string, onNewMessage: (message: any) => void) {
  const callbackRef = useRef(onNewMessage);
  callbackRef.current = onNewMessage;

  useEffect(() => {
    if (!chatChannelId) return;

    const channel = pusherClient.subscribe(chatChannelId);
    const handler = (data: any) => callbackRef.current(data);
    channel.bind("new-message", handler);

    return () => {
      channel.unbind("new-message", handler);
      pusherClient.unsubscribe(chatChannelId);
    };
  }, [chatChannelId]);
}

export function usePusherNotifications(userId: string, onNewNotification: (notification: any) => void) {
  const callbackRef = useRef(onNewNotification);
  callbackRef.current = onNewNotification;

  useEffect(() => {
    if (!userId) return;

    const channelName = `user-${userId}`;
    const channel = pusherClient.subscribe(channelName);

    const handler = (data: any) => {
      console.log("[Pusher] Notification received:", data);
      callbackRef.current(data);
    };

    channel.bind("new-notification", handler);

    console.log(`[Pusher] Subscribed to channel: ${channelName}`);

    return () => {
      channel.unbind("new-notification", handler);
      pusherClient.unsubscribe(channelName);
      console.log(`[Pusher] Unsubscribed from channel: ${channelName}`);
    };
  }, [userId]);
}
