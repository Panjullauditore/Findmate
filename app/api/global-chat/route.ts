import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";

// GET: Fetch recent global messages (accessible to everyone)
export async function GET() {
  try {
    const messages = await prisma.globalMessage.findMany({
      orderBy: { createdAt: "asc" },
      take: 100,
      include: {
        user: {
          select: { id: true, username: true, image: true, role: true },
        },
      },
    });

    return NextResponse.json({ success: true, data: messages });
  } catch (error) {
    console.error("Fetch global messages error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

// POST: Send a global message (requires login)
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "You must be logged in to chat" }, { status: 401 });
    }

    // Check if user is banned
    const user = await prisma.user.findUnique({ where: { id: session.user.id as string } });
    if (user?.isBanned) {
      return NextResponse.json({ success: false, message: "You are banned from chatting" }, { status: 403 });
    }

    let { content } = await req.json();
    if (!content || typeof content !== "string" || !content.trim()) {
      return NextResponse.json({ success: false, message: "Message cannot be empty" }, { status: 400 });
    }
    
    content = content.trim();

    // Handle system broadcasts
    const isAdmin = session.user.role === "ADMIN";
    const isSystemBroadcast = content.startsWith("@@SYSTEM@@");
    
    if (isSystemBroadcast && !isAdmin) {
      // Prevent regular users from spoofing system messages
      content = content.replace("@@SYSTEM@@", "").trim();
    }

    const message = await prisma.globalMessage.create({
      data: {
        userId: session.user.id as string,
        content: content,
      },
      include: {
        user: {
          select: { id: true, username: true, image: true, role: true },
        },
      },
    });

    // Broadcast to all clients
    await pusherServer.trigger("global-chat", "new-message", message);

    return NextResponse.json({ success: true, data: message });
  } catch (error) {
    console.error("Send global message error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
