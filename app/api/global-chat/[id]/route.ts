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

    const message = await prisma.globalMessage.findUnique({
      where: { id },
    });

    if (!message) {
      return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });
    }

    const isAdmin = session.user.role === "ADMIN";

    if (!isAdmin) {
      if (message.userId !== session.user.id) {
        return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
      }

      // 3 minutes limit for regular users
      const THREE_MINUTES = 3 * 60 * 1000;
      if (Date.now() - message.createdAt.getTime() > THREE_MINUTES) {
        return NextResponse.json({ success: false, message: "Time limit exceeded to unsend this message." }, { status: 400 });
      }
    }

    const isOwner = message.userId === session.user.id;
    const deletedContent = (isAdmin && !isOwner) 
      ? "🚫 This message was deleted by admin." 
      : "🚫 This message was deleted";

    // Soft delete
    const updated = await prisma.globalMessage.update({
      where: { id },
      data: { isDeleted: true, content: deletedContent },
      include: {
        user: { select: { id: true, username: true, image: true, role: true } },
      },
    });

    await pusherServer.trigger("global-chat", "message-deleted", updated);

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Delete global message error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
