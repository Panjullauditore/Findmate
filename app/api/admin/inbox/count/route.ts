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

    // Count unread messages sent TO the admin (from users)
    const count = await prisma.message.count({
      where: {
        receiverId: adminId,
        isRead: false,
      },
    });

    return NextResponse.json({ success: true, data: count });
  } catch (error) {
    console.error("Fetching inbox count error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
