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

    const presenceData = {
      user_id: session.user.id,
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
