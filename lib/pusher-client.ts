import PusherClient from "pusher-js";

const globalForPusher = globalThis as unknown as {
  pusherClient: PusherClient | undefined;
};

export const pusherClient =
  typeof window !== "undefined"
    ? (globalForPusher.pusherClient ??
      new PusherClient(process.env.NEXT_PUBLIC_PUSHER_APP_KEY!, {
        cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
        authEndpoint: "/api/pusher/auth",
      }))
    : ({} as any);

if (process.env.NODE_ENV !== "production" && typeof window !== "undefined") {
  globalForPusher.pusherClient = pusherClient;
}
