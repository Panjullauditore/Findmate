import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") return new Response("Unauthorized", { status: 401 });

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
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") return new Response("Unauthorized", { status: 401 });

  try {
    const { id, action } = await req.json(); // action can be "DISMISS", "BAN"
    const report = await prisma.report.findUnique({ where: { id } });
    if (!report) return new Response("Not found", { status: 404 });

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

    import("@/lib/pusher-server").then(({ pusherServer }) => {
      pusherServer.trigger("admin-reports", "report-resolved", { type: "report-resolved" });
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
