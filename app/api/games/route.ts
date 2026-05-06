import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const games = await prisma.game.findMany({
      where: { isActive: true },
      include: {
        roles: true,
        ranks: {
          orderBy: { tierLevel: "asc" },
        },
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ success: true, data: games });
  } catch (error) {
    console.error("Failed to fetch games:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
