import { NextResponse } from "next/server";
import { pusherServer } from "@/lib/pusher-server";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const data = await req.formData();
    const socketId = data.get("socket_id") as string;
    const channelName = data.get("channel_name") as string;

    if (!socketId || !channelName) {
      return NextResponse.json({ message: "Invalid request" }, { status: 400 });
    }

    // H-1: Validate channel ownership to prevent unauthorized subscriptions
    const userId = session.user.id;
    const userRole = session.user.role;

    // Validate user-specific channels (e.g., "user-<userId>")
    if (channelName.startsWith("user-")) {
      const channelUserId = channelName.replace("user-", "");
      if (channelUserId !== userId) {
        return NextResponse.json({ message: "Forbidden: cannot subscribe to another user's channel" }, { status: 403 });
      }
    }

    // Validate admin-only channels
    if (channelName.startsWith("admin-") && userRole !== "ADMIN") {
      return NextResponse.json({ message: "Forbidden: admin channel access denied" }, { status: 403 });
    }

    // Validate chat channels — only participants can subscribe
    const chatChannelRegex = /^chat-(.+)$/;
    const chatMatch = channelName.match(chatChannelRegex);
    if (chatMatch) {
      const participants = chatMatch[1].split("-");
      if (!participants.includes(userId)) {
        return NextResponse.json({ message: "Forbidden: not a participant in this chat" }, { status: 403 });
      }
    }

    const presenceData = {
      user_id: userId,
      user_info: {
        username: session.user.username,
      },
    };

    const authResponse = pusherServer.authorizeChannel(socketId, channelName, presenceData);
    return NextResponse.json(authResponse);
  } catch (error) {
    console.error("Pusher Auth Error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
