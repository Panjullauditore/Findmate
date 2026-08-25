import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";
import { reportSchema, getFirstZodError } from "@/lib/validation";
import { sanitizeInput } from "@/lib/sanitize";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    // Rate limit: 3 reports per user per hour
    const { success: allowed } = rateLimit(`report:${session.user.id}`, 3, 60_000 * 60);
    if (!allowed) {
      return NextResponse.json(
        { success: false, message: "Too many reports. Please try again later." },
        { status: 429 }
      );
    }

    const body = await req.json();

    // Validate with Zod schema
    const parsed = reportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const { reportedId, reason, description } = parsed.data;

    if (session.user.id === reportedId) {
      return NextResponse.json({ success: false, message: "You cannot report yourself" }, { status: 400 });
    }

    const sanitizedReason = sanitizeInput(reason, 200);
    const sanitizedDescription = sanitizeInput(description, 2000);

    const report = await prisma.report.create({
      data: {
        reporterId: session.user.id,
        reportedId,
        reason: sanitizedReason,
        description: sanitizedDescription,
      },
    });

    // H-7: Use static import with proper error handling instead of fire-and-forget
    try {
      await pusherServer.trigger("admin-reports", "new-report", { type: "new-report" });
    } catch (err) {
      console.error("Failed to notify admins of new report:", err);
    }

    return NextResponse.json({ success: true, data: report });
  } catch (error) {
    console.error("Report Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
