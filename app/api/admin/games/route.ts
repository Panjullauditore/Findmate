import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET: List all games (including inactive) with roles & ranks
export async function GET() {
  try {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
    }

    const games = await prisma.game.findMany({
      include: {
        roles: { orderBy: { name: "asc" } },
        ranks: { orderBy: { tierLevel: "asc" } },
        _count: { select: { preferences: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: games });
  } catch (error) {
    console.error("Admin get games error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

// POST: Create a new game with roles and ranks
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
    }

    const { name, slug, maxTeamSize, roles, ranks } = await req.json();

    if (!name || !slug) {
      return NextResponse.json({ success: false, message: "Name and slug are required" }, { status: 400 });
    }

    // Check for duplicate slug
    const existing = await prisma.game.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json({ success: false, message: "A game with this slug already exists" }, { status: 409 });
    }

    const game = await prisma.game.create({
      data: {
        name,
        slug,
        maxTeamSize: maxTeamSize || 5,
        roles: {
          create: (roles || []).map((r: string) => ({ name: r })),
        },
        ranks: {
          create: (ranks || []).map((r: string, i: number) => ({ name: r, tierLevel: i + 1 })),
        },
      },
      include: {
        roles: true,
        ranks: { orderBy: { tierLevel: "asc" } },
      },
    });

    const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0] || req.headers.get("x-real-ip") || "127.0.0.1";

    // Log admin action
    await prisma.adminLog.create({
      data: {
        adminId: session.user.id as string,
        action: "CREATE_GAME",
        targetType: "Game",
        targetId: game.id,
        details: { name: game.name },
        ipAddress,
      },
    });

    return NextResponse.json({ success: true, data: game });
  } catch (error) {
    console.error("Admin create game error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

// PATCH: Update a game (name, slug, maxTeamSize, isActive, roles, ranks)
export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
    }

    const { id, name, slug, maxTeamSize, isActive, roles, ranks } = await req.json();

    if (!id) {
      return NextResponse.json({ success: false, message: "Game ID is required" }, { status: 400 });
    }

    // Build update data
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (slug !== undefined) updateData.slug = slug;
    if (maxTeamSize !== undefined) updateData.maxTeamSize = maxTeamSize;
    if (isActive !== undefined) updateData.isActive = isActive;

    const game = await prisma.game.update({
      where: { id },
      data: updateData,
    });

    // If roles are provided, replace all roles (batch operation — fixes N+1)
    if (roles !== undefined) {
      await prisma.gameRole.deleteMany({ where: { gameId: id } });
      if (roles.length > 0) {
        await prisma.gameRole.createMany({
          data: roles.map((name: string) => ({ gameId: id, name })),
        });
      }
    }

    // If ranks are provided, replace all ranks (batch operation — fixes N+1)
    if (ranks !== undefined) {
      await prisma.gameRank.deleteMany({ where: { gameId: id } });
      if (ranks.length > 0) {
        await prisma.gameRank.createMany({
          data: ranks.map((name: string, i: number) => ({ gameId: id, name, tierLevel: i + 1 })),
        });
      }
    }

    // Fetch updated game with relations
    const updatedGame = await prisma.game.findUnique({
      where: { id },
      include: {
        roles: { orderBy: { name: "asc" } },
        ranks: { orderBy: { tierLevel: "asc" } },
      },
    });

    const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0] || req.headers.get("x-real-ip") || "127.0.0.1";

    // Log admin action
    await prisma.adminLog.create({
      data: {
        adminId: session.user.id as string,
        action: "UPDATE_GAME",
        targetType: "Game",
        targetId: id,
        details: { name: game.name },
        ipAddress,
      },
    });

    return NextResponse.json({ success: true, data: updatedGame });
  } catch (error) {
    console.error("Admin update game error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

// DELETE: Delete a game and all its relations
export async function DELETE(req: Request) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
    }

    const { id } = await req.json();

    if (!id) {
      return NextResponse.json({ success: false, message: "Game ID is required" }, { status: 400 });
    }

    const game = await prisma.game.findUnique({ where: { id } });
    if (!game) {
      return NextResponse.json({ success: false, message: "Game not found" }, { status: 404 });
    }

    // Delete game (cascade will handle roles, ranks, preferences)
    await prisma.game.delete({ where: { id } });

    const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0] || req.headers.get("x-real-ip") || "127.0.0.1";

    // Log admin action
    await prisma.adminLog.create({
      data: {
        adminId: session.user.id as string,
        action: "DELETE_GAME",
        targetType: "Game",
        targetId: id,
        details: { name: game.name },
        ipAddress,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin delete game error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
