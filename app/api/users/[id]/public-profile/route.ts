import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    if (!id) {
      return NextResponse.json({ success: false, message: "User ID required" }, { status: 400 });
    }

    const session = await auth();

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        image: true,
        role: true,
        bio: true,
        totalRating: true,
        totalMatches: true,
        preferences: {
          take: 1,
          orderBy: { isMainGame: 'desc' },
          include: {
            rank: true,
            roles: { include: { role: true } }
          }
        }
      }
    });

    if (!user) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    let friendshipStatus: string | null = null;
    if (session?.user) {
      const currentUserId = session.user.id;
      const friendship = await prisma.friendRequest.findFirst({
        where: {
          OR: [
            { senderId: currentUserId, receiverId: id },
            { senderId: id, receiverId: currentUserId }
          ]
        },
        select: { status: true }
      });
      if (friendship) {
        friendshipStatus = friendship.status;
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        ...user,
        friendshipStatus
      }
    });
  } catch (error) {
    console.error("Public profile fetch error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
