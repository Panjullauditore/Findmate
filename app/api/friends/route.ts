import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id as string;

    // Fetch accepted friends
    const friends = await prisma.friendRequest.findMany({
      where: {
        status: "ACCEPTED",
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
      include: {
        sender: { select: { id: true, username: true, image: true, isOnline: true, role: true } },
        receiver: { select: { id: true, username: true, image: true, isOnline: true, role: true } },
      },
    });

    // Map the friend request to standard User structures representing the "friend"
    const mappedFriends = friends.map((f: any) => (f.senderId === userId ? f.receiver : f.sender));

    return NextResponse.json({ success: true, data: mappedFriends });
  } catch (error) {
    console.error("Fetching friends error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
