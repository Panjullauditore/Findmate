import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
    }

    const totalUsers = await prisma.user.count({ where: { role: "USER" } });
    const bannedUsers = await prisma.user.count({ where: { isBanned: true } });
    const totalGames = await prisma.game.count();
    const pendingReports = await prisma.report.count({ where: { status: "PENDING" } });
    const totalReviews = await prisma.review.count();
    const totalGlobalMessages = await prisma.globalMessage.count();
    
    const recentLogs = await prisma.adminLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        admin: { select: { username: true } }
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        stats: { totalUsers, bannedUsers, totalGames, pendingReports, totalReviews, totalGlobalMessages },
        logs: recentLogs
      }
    });
  } catch (error) {
    console.error("Admin dashboard stats error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
