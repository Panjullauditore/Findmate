import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { sanitizeInput, isAllowedImageUrl } from "@/lib/sanitize";

export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { bio: true, image: true, username: true, fullName: true, lastUsernameChangeAt: true },
    });

    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    console.error("Profile fetch error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { bio, image, username } = body;

    const dataToUpdate: Record<string, unknown> = {};

    if (bio !== undefined) {
      if (typeof bio !== "string") {
        return NextResponse.json({ success: false, message: "Invalid bio" }, { status: 400 });
      }
      dataToUpdate.bio = sanitizeInput(bio, 500);
    }

    // M-7: Validate image URL against allowed domains
    if (image !== undefined) {
      if (typeof image !== "string" || !isAllowedImageUrl(image)) {
        return NextResponse.json(
          { success: false, message: "Invalid image URL. Must be from an allowed provider." },
          { status: 400 }
        );
      }
      dataToUpdate.image = image;
    }

    if (username !== undefined) {
      if (!username || typeof username !== "string" || username.trim() === "") {
        return NextResponse.json({ success: false, message: "Username cannot be empty" }, { status: 400 });
      }

      // Validate username format (L-3)
      if (!/^[a-zA-Z0-9_]+$/.test(username) || username.length < 3 || username.length > 20) {
        return NextResponse.json(
          { success: false, message: "Username must be 3-20 characters and can only contain letters, numbers, and underscores." },
          { status: 400 }
        );
      }
      
      const currentUser = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { username: true, lastUsernameChangeAt: true },
      });

      if (currentUser?.username !== username) {
        // Enforce 14-day restriction
        if (currentUser?.lastUsernameChangeAt) {
          const daysSinceLastChange = (Date.now() - currentUser.lastUsernameChangeAt.getTime()) / (1000 * 60 * 60 * 24);
          if (daysSinceLastChange < 14) {
            return NextResponse.json({ 
              success: false, 
              message: `You can only change your username once every 14 days. Please try again later.` 
            }, { status: 403 });
          }
        }

        // Check uniqueness
        const existing = await prisma.user.findUnique({ where: { username } });
        if (existing) {
          return NextResponse.json({ success: false, message: "Username is already taken" }, { status: 409 });
        }

        dataToUpdate.username = sanitizeInput(username, 20);
        dataToUpdate.lastUsernameChangeAt = new Date();
      }
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: dataToUpdate,
    });

    return NextResponse.json({ success: true, message: "Profile updated successfully" });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await prisma.user.delete({
      where: { id: session.user.id },
    });

    return NextResponse.json({ success: true, message: "Account deleted successfully" });
  } catch (error) {
    console.error("Account deletion error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete account" },
      { status: 500 }
    );
  }
}
