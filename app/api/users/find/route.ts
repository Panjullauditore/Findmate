import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const session = await auth();
    const currentUserId = session?.user?.id;

    const { searchParams } = new URL(req.url);
    const gameId = searchParams.get("gameId");
    const rankId = searchParams.get("rankId");
    const roleIds = searchParams.getAll("roleIds[]");
    const minRating = parseFloat(searchParams.get("minRating") || "0");
    const search = searchParams.get("search")?.trim();

    if (!gameId) {
      return NextResponse.json({ success: true, data: [] });
    }

    const users = await prisma.user.findMany({
      where: {
        isBanned: false,
        totalRating: { gte: minRating },
        ...(search && {
          OR: [
            { username: { contains: search, mode: "insensitive" as const } },
            { fullName: { contains: search, mode: "insensitive" as const } },
          ],
        }),
        preferences: {
          some: {
            gameId: gameId,
            ...(rankId && { rankId }),
            ...(roleIds.length > 0 && {
              roles: {
                some: { roleId: { in: roleIds } },
              },
            }),
          },
        },
      },
      select: {
        id: true,
        username: true,
        fullName: true,
        image: true,
        bio: true,
        totalRating: true,
        totalMatches: true,
        isOnline: true,
        lastSeen: true,
        preferences: {
          where: { gameId },
          include: {
            game: { select: { id: true, name: true, slug: true } },
            rank: { select: { id: true, name: true, tierLevel: true } },
            roles: { include: { role: { select: { id: true, name: true } } } },
          },
        },
      },
      take: 30,
      orderBy: { lastSeen: "desc" },
    });

    const mappedUsers = users.map((u: any) => ({
      ...u,
      preferences: u.preferences.map((p: any) => ({
        game: p.game,
        rank: p.rank,
        roles: p.roles.map((r: any) => r.role),
        playTime: p.playTime,
        isMainGame: p.isMainGame,
      })),
    }));

    return NextResponse.json({ success: true, data: mappedUsers });
  } catch (error) {
    console.error("Find users error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
