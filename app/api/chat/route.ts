import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";
import { chatMessageSchema, getFirstZodError } from "@/lib/validation";
import { sanitizeInput } from "@/lib/sanitize";
import { rateLimit } from "@/lib/rate-limit";

// Send a new message
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    // Rate limit: 30 messages per user per minute
    const { success: allowed } = rateLimit(`chat:${session.user.id}`, 30, 60_000);
    if (!allowed) {
      return NextResponse.json(
        { success: false, message: "You are sending messages too fast. Please slow down." },
        { status: 429 }
      );
    }

    const body = await req.json();

    // Validate with Zod schema
    const parsed = chatMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const { receiverId } = parsed.data;
    const content = sanitizeInput(parsed.data.content, 4000);
    const senderId = session.user.id as string;

    if (!content) {
      return NextResponse.json({ success: false, message: "Message cannot be empty" }, { status: 400 });
    }

    // Verify friendship status or if either user is an admin
    const sender = await prisma.user.findUnique({
      where: { id: senderId },
      select: { role: true },
    });
    const receiver = await prisma.user.findUnique({
      where: { id: receiverId },
      select: { role: true },
    });

    if (!receiver) {
      return NextResponse.json({ success: false, message: "Receiver not found" }, { status: 404 });
    }

    const isSupportOrAdmin = sender?.role === "ADMIN" || receiver?.role === "ADMIN";

    if (!isSupportOrAdmin) {
      const friendship = await prisma.friendRequest.findFirst({
        where: {
          OR: [
            { senderId, receiverId, status: "ACCEPTED" },
            { senderId: receiverId, receiverId: senderId, status: "ACCEPTED" },
          ],
        },
      });
      if (!friendship) {
        return NextResponse.json(
          { success: false, message: "You must be friends with this user to send messages." },
          { status: 403 }
        );
      }
    }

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

    // Verify friendship status or if either user is an admin
    const sender = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });
    const peer = await prisma.user.findUnique({
      where: { id: peerId },
      select: { role: true },
    });

    if (!peer) {
      return NextResponse.json({ success: false, message: "Peer not found" }, { status: 404 });
    }

    const isSupportOrAdmin = sender?.role === "ADMIN" || peer?.role === "ADMIN";

    if (!isSupportOrAdmin) {
      const friendship = await prisma.friendRequest.findFirst({
        where: {
          OR: [
            { senderId: userId, receiverId: peerId, status: "ACCEPTED" },
            { senderId: peerId, receiverId: userId, status: "ACCEPTED" },
          ],
        },
      });
      if (!friendship) {
        return NextResponse.json(
          { success: false, message: "You must be friends with this user to view messages." },
          { status: 403 }
        );
      }
    }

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
