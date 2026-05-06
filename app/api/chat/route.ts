import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";

// Send a new message
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { receiverId, content } = await req.json();
    if (!receiverId || !content) {
      return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 });
    }

    const senderId = session.user.id as string;

    const message = await prisma.message.create({
      data: {
        senderId,
        receiverId,
        content,
      },
      include: {
        sender: { select: { id: true, username: true, image: true } },
      },
    });

    const channelName = `chat-${[senderId, receiverId].sort().join("-")}`;

    // Broadcast to the channel so the receiving end gets it instantly
    await pusherServer.trigger(channelName, "new-message", message);
    
    // Also notify the receiver specifically for their general notifications
    await pusherServer.trigger(`user-${receiverId}`, "new-notification", {
      type: "MESSAGE",
      message: `New message from ${session.user.username}`,
      data: message,
    });

    // If the receiver is an admin, also trigger admin-inbox for the bubble notification
    const receiver = await prisma.user.findUnique({
      where: { id: receiverId },
      select: { role: true },
    });
    if (receiver?.role === "ADMIN") {
      await pusherServer.trigger("admin-inbox", "new-message", {
        type: "new-support-message",
        senderId,
        senderName: session.user.username,
      });
    }

    return NextResponse.json({ success: true, data: message });
  } catch (error) {
    console.error("Sending message error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

// Fetch messages between current user and a target user
export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const peerId = searchParams.get("peerId");
    
    if (!peerId) {
      return NextResponse.json({ success: false, message: "peerId is required" }, { status: 400 });
    }

    const userId = session.user.id as string;

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId, receiverId: peerId },
          { senderId: peerId, receiverId: userId },
        ],
      },
      orderBy: { createdAt: "asc" },
      take: 100, // Limit to 100 recent messages
    });

    return NextResponse.json({ success: true, data: messages });
  } catch (error) {
    console.error("Fetching messages error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
