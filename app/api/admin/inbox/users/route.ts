import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const adminId = session.user.id as string;

    // Fetch all unique users who have sent a message to or received a message from the admin
    const messages = await prisma.message.findMany({
      where: {
        OR: [{ senderId: adminId }, { receiverId: adminId }],
      },
      include: {
        sender: { select: { id: true, username: true, image: true, isOnline: true, role: true } },
        receiver: { select: { id: true, username: true, image: true, isOnline: true, role: true } },
      },
      orderBy: { createdAt: 'desc' }
    });

    // Extract unique users
    const userMap = new Map();
    for (const msg of messages) {
      const otherUser = msg.senderId === adminId ? msg.receiver : msg.sender;
      if (!userMap.has(otherUser.id)) {
        userMap.set(otherUser.id, otherUser);
      }
    }

    return NextResponse.json({ success: true, data: Array.from(userMap.values()) });
  } catch (error) {
    console.error("Fetching admin inbox users error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
