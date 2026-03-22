import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth-helper";

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { userId } = await request.json();
    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    if (userId === auth.user.id) {
      return NextResponse.json({ error: "Cannot follow yourself" }, { status: 400 });
    }

    await prisma.follow.create({
      data: {
        followerId: auth.user.id,
        followedId: userId,
      },
    }).catch((error: any) => {
      if (error?.code !== "P2002") {
        throw error;
      }
      // already following
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Follow failed", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { userId } = await request.json();
    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    await prisma.follow.delete({
      where: {
        followerId_followedId: {
          followerId: auth.user.id,
          followedId: userId,
        },
      },
    }).catch((error: any) => {
      if (error?.code !== "P2025") {
        throw error;
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Unfollow failed", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
