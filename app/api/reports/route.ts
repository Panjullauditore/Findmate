import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { reportedId, reason, description } = await req.json();

    if (!reportedId || !reason || !description) {
      return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 });
    }

    if (session.user.id === reportedId) {
      return NextResponse.json({ success: false, message: "You cannot report yourself" }, { status: 400 });
    }

    const report = await prisma.report.create({
      data: {
        reporterId: session.user.id,
        reportedId,
        reason,
        description,
      },
    });

    // Notify admins instantly
    import("@/lib/pusher-server").then(({ pusherServer }) => {
      pusherServer.trigger("admin-reports", "new-report", { type: "new-report" });
    });

    return NextResponse.json({ success: true, data: report });
  } catch (error) {
    console.error("Report Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
