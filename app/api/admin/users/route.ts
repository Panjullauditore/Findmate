import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// Get all users (admin only)
export async function GET() {
  try {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
    }

    const users = await prisma.user.findMany({
      where: { role: "USER" },
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        image: true,
        isBanned: true,
        isOnline: true,
        totalRating: true,
        totalMatches: true,
        createdAt: true,
        lastSeen: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: users });
  } catch (error) {
    console.error("Admin get users error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

// Ban/Unban a user (admin only)
export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
    }

    const { userId, isBanned } = await req.json();

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { isBanned },
    });

    // Log admin action
    await prisma.adminLog.create({
      data: {
        adminId: session.user.id as string,
        action: isBanned ? "BAN_USER" : "UNBAN_USER",
        targetType: "User",
        targetId: userId,
        details: { username: updated.username },
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Admin ban user error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
