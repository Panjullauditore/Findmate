import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// Mark all messages from a specific user as read
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { senderId } = await req.json();
    if (!senderId) {
      return NextResponse.json({ success: false, message: "senderId is required" }, { status: 400 });
    }

    const adminId = session.user.id as string;

    await prisma.message.updateMany({
      where: {
        senderId: senderId,
        receiverId: adminId,
        isRead: false,
      },
      data: { isRead: true },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Mark read error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
