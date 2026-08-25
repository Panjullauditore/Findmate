import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";
import { adminReportActionSchema, getFirstZodError } from "@/lib/validation";

export async function GET() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const reports = await prisma.report.findMany({
      include: {
        reporter: { select: { id: true, username: true, email: true } },
        reported: { select: { id: true, username: true, email: true, isBanned: true } },
        handledBy: { select: { username: true } },
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json({ success: true, data: reports });
  } catch (error) {
    console.error("Admin get reports error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();

    // H-5: Validate action enum with Zod
    const parsed = adminReportActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const { id, action } = parsed.data;

    const report = await prisma.report.findUnique({ where: { id } });
    if (!report) {
      return NextResponse.json({ success: false, message: "Report not found" }, { status: 404 });
    }

    if (action === "DISMISS") {
      await prisma.report.update({
        where: { id },
        data: { status: "DISMISSED", handledById: session.user.id }
      });
    } else if (action === "BAN") {
      // Ban the reported user
      await prisma.user.update({
        where: { id: report.reportedId },
        data: { isBanned: true }
      });
      // Resolve the report
      await prisma.report.update({
        where: { id },
        data: { status: "RESOLVED", handledById: session.user.id }
      });
    }

    try {
      await pusherServer.trigger("admin-reports", "report-resolved", { type: "report-resolved" });
    } catch (err) {
      console.error("Failed to send report-resolved Pusher event:", err);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Admin patch report error:", err);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
