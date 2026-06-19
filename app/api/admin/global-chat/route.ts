import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// DELETE: Admin deletes a global chat message
export async function DELETE(req: Request) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
    }

    const { messageId } = await req.json();
    if (!messageId) {
      return NextResponse.json({ success: false, message: "messageId required" }, { status: 400 });
    }

    await prisma.globalMessage.delete({ where: { id: messageId } });

    const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0] || req.headers.get("x-real-ip") || "127.0.0.1";

    // Log action
    await prisma.adminLog.create({
      data: {
        adminId: session.user.id as string,
        action: "DELETE_GLOBAL_MESSAGE",
        targetType: "GlobalMessage",
        targetId: messageId,
        ipAddress,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin delete global message error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
