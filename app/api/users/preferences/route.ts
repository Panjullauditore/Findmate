import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET: Get current user's game preferences
export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const preferences = await prisma.userGamePreference.findMany({
      where: { userId: session.user.id as string },
      include: {
        game: { select: { id: true, name: true, slug: true } },
        rank: { select: { id: true, name: true } },
        roles: {
          include: { role: { select: { id: true, name: true } } },
        },
      },
    });

    return NextResponse.json({ success: true, data: preferences });
  } catch (error) {
    console.error("Fetch preferences error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

// POST: Add or update a game preference
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { gameId, rankId, roleIds, isMainGame } = await req.json();
    const userId = session.user.id as string;

    if (!gameId) {
      return NextResponse.json({ success: false, message: "gameId is required" }, { status: 400 });
    }

    // Upsert the preference
    const preference = await prisma.userGamePreference.upsert({
      where: { userId_gameId: { userId, gameId } },
      update: {
        rankId: rankId || null,
        isMainGame: isMainGame || false,
      },
      create: {
        userId,
        gameId,
        rankId: rankId || null,
        isMainGame: isMainGame || false,
      },
    });

    // Update roles: delete old and create new
    await prisma.userGameRole.deleteMany({
      where: { preferenceId: preference.id },
    });

    if (roleIds && roleIds.length > 0) {
      await prisma.userGameRole.createMany({
        data: roleIds.map((roleId: string) => ({
          preferenceId: preference.id,
          roleId,
        })),
      });
    }

    return NextResponse.json({ success: true, data: preference });
  } catch (error) {
    console.error("Save preference error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

// DELETE: Remove a game preference
export async function DELETE(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { gameId } = await req.json();
    const userId = session.user.id as string;

    await prisma.userGamePreference.delete({
      where: { userId_gameId: { userId, gameId } },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete preference error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
