import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";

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

    const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0] || req.headers.get("x-real-ip") || "127.0.0.1";

    // Log admin action
    await prisma.adminLog.create({
      data: {
        adminId: session.user.id as string,
        action: isBanned ? "BAN_USER" : "UNBAN_USER",
        targetType: "User",
        targetId: userId,
        details: { username: updated.username },
        ipAddress,
      },
    });

    if (isBanned) {
      try {
        await pusherServer.trigger(`user-${userId}`, "new-notification", {
          type: "BAN",
          message: "Your account has been suspended.",
        });
      } catch (err) {
        console.error("Failed to send ban pusher trigger:", err);
      }
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Admin ban user error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

// DELETE: Permanently delete a user (admin only)
export async function DELETE(req: Request) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
    }

    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json({ success: false, message: "userId is required" }, { status: 400 });
    }

    // Prevent admin from deleting themselves
    if (userId === session.user.id) {
      return NextResponse.json({ success: false, message: "You cannot delete your own account" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: userId }, select: { username: true, role: true } });
    if (!user) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    // Prevent deleting other admins
    if (user.role === "ADMIN") {
      return NextResponse.json({ success: false, message: "Cannot delete an admin account" }, { status: 403 });
    }

    try {
      await pusherServer.trigger(`user-${userId}`, "new-notification", {
        type: "DELETE",
        message: "Your account has been permanently deleted.",
      });
    } catch (err) {
      console.error("Failed to send delete pusher trigger:", err);
    }

    // Delete user (cascade will handle related data)
    await prisma.user.delete({ where: { id: userId } });

    const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0] || req.headers.get("x-real-ip") || "127.0.0.1";

    // Log admin action
    await prisma.adminLog.create({
      data: {
        adminId: session.user.id as string,
        action: "DELETE_USER",
        targetType: "User",
        targetId: userId,
        details: { username: user.username },
        ipAddress,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin delete user error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
