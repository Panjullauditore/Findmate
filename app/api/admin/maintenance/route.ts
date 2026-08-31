import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// GET current maintenance status
export async function GET() {
  try {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const setting = await prisma.systemSetting.findUnique({
      where: { key: "maintenance_mode" },
    });

    const isMaintenance = setting ? setting.value === "true" : process.env.NEXT_PUBLIC_MAINTENANCE_MODE === "true";

    return NextResponse.json({ success: true, isMaintenance });
  } catch (error) {
    console.error("Get maintenance setting error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

// POST toggle maintenance status (Admin only)
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { isMaintenance } = await req.json();

    const setting = await prisma.systemSetting.upsert({
      where: { key: "maintenance_mode" },
      update: { value: String(isMaintenance) },
      create: { key: "maintenance_mode", value: String(isMaintenance) },
    });

    // Log admin action
    await prisma.adminLog.create({
      data: {
        adminId: session.user.id as string,
        action: isMaintenance ? "ENABLE_MAINTENANCE" : "DISABLE_MAINTENANCE",
        targetType: "SYSTEM",
        targetId: "maintenance_mode",
        details: { isMaintenance },
      },
    });

    return NextResponse.json({
      success: true,
      isMaintenance: setting.value === "true",
      message: `Maintenance mode ${isMaintenance ? "activated" : "deactivated"} successfully`,
    });
  } catch (error) {
    console.error("Toggle maintenance error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
