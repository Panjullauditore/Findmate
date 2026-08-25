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

    // H-6: Use distinct query instead of fetching ALL messages then deduplicating in memory.
    // First, get unique user IDs that have exchanged messages with the admin.
    const sentToAdmin = await prisma.message.findMany({
      where: { receiverId: adminId },
      select: { senderId: true },
      distinct: ['senderId'],
      orderBy: { createdAt: 'desc' },
    });

    const receivedFromAdmin = await prisma.message.findMany({
      where: { senderId: adminId },
      select: { receiverId: true },
      distinct: ['receiverId'],
      orderBy: { createdAt: 'desc' },
    });

    // Merge unique user IDs
    const userIdSet = new Set<string>();
    for (const msg of sentToAdmin) userIdSet.add(msg.senderId);
    for (const msg of receivedFromAdmin) userIdSet.add(msg.receiverId);

    // Remove the admin's own ID
    userIdSet.delete(adminId);

    if (userIdSet.size === 0) {
      return NextResponse.json({ success: true, data: [] });
    }

    // Fetch user details in a single query
    const users = await prisma.user.findMany({
      where: { id: { in: Array.from(userIdSet) } },
      select: { id: true, username: true, image: true, isOnline: true, role: true },
    });

    return NextResponse.json({ success: true, data: users });
  } catch (error) {
    console.error("Fetching admin inbox users error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
