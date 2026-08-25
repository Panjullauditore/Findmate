import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    const currentUserId = session?.user?.id;

    // Guest: return popular players (top rated)
    if (!currentUserId) {
      const popular = await prisma.user.findMany({
        where: { isBanned: false, role: "USER" },
        select: {
          id: true,
          username: true,
          image: true,
          bio: true,
          totalRating: true,
          totalMatches: true,
          preferences: {
            take: 1,
            orderBy: { isMainGame: "desc" },
            include: {
              game: { select: { id: true, name: true } },
              rank: { select: { id: true, name: true } },
            },
          },
        },
        orderBy: { totalRating: "desc" },
        take: 20,
      });

      return NextResponse.json({
        success: true,
        data: popular,
        type: "popular",
      });
    }

    // Logged-in: get user's game preferences
    const userPrefs = await prisma.userGamePreference.findMany({
      where: { userId: currentUserId },
      select: { gameId: true, isMainGame: true },
      orderBy: { isMainGame: "desc" },
    });

    if (userPrefs.length === 0) {
      // No preferences set — return popular
      const popular = await prisma.user.findMany({
        where: { isBanned: false, id: { not: currentUserId }, role: "USER" },
        select: {
          id: true,
          username: true,
          image: true,
          bio: true,
          totalRating: true,
          totalMatches: true,
          preferences: {
            take: 1,
            orderBy: { isMainGame: "desc" },
            include: {
              game: { select: { id: true, name: true } },
              rank: { select: { id: true, name: true } },
            },
          },
        },
        orderBy: { totalRating: "desc" },
        take: 20,
      });

      return NextResponse.json({
        success: true,
        data: popular,
        type: "popular",
      });
    }

    // Get users who play the same games
    const gameIds = userPrefs.map((p) => p.gameId);
    const mainGameId = userPrefs.find((p) => p.isMainGame)?.gameId || gameIds[0];

    const recommended = await prisma.user.findMany({
      where: {
        isBanned: false,
        id: { not: currentUserId },
        role: "USER",
        preferences: {
          some: { gameId: { in: gameIds } },
        },
      },
      select: {
        id: true,
        username: true,
        image: true,
        bio: true,
        totalRating: true,
        totalMatches: true,
        preferences: {
          where: { gameId: { in: gameIds } },
          include: {
            game: { select: { id: true, name: true } },
            rank: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: [{ totalRating: "desc" }, { lastSeen: "desc" }],
      take: 50,
    });

    // Sort: prioritize users who share the main game
    const sorted = recommended.sort((a, b) => {
      const aHasMain = a.preferences.some((p) => p.gameId === mainGameId);
      const bHasMain = b.preferences.some((p) => p.gameId === mainGameId);
      if (aHasMain && !bHasMain) return -1;
      if (!aHasMain && bHasMain) return 1;
      return 0;
    });

    return NextResponse.json({
      success: true,
      data: sorted,
      type: "recommended",
      mainGame: mainGameId,
    });
  } catch (error) {
    console.error("Recommendations error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
