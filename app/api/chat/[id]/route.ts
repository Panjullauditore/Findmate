import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const message = await prisma.message.findUnique({
      where: { id },
    });

    if (!message) {
      return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });
    }

    if (message.senderId !== session.user.id) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    // 3 minutes limit
    const THREE_MINUTES = 3 * 60 * 1000;
    if (Date.now() - message.createdAt.getTime() > THREE_MINUTES) {
      return NextResponse.json({ success: false, message: "Time limit exceeded to unsend this message." }, { status: 400 });
    }

    // Soft delete
    const updated = await prisma.message.update({
      where: { id },
      data: { isDeleted: true, content: "🚫 This message was deleted" },
      include: {
        sender: { select: { id: true, username: true, image: true } },
      },
    });

    const channelName = `chat-${[message.senderId, message.receiverId].sort().join("-")}`;
    await pusherServer.trigger(channelName, "message-deleted", updated);

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Delete message error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
