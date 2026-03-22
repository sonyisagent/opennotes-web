import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth-helper";

async function respondWithCount(postId: string, liked: boolean) {
  const count = await prisma.like.count({ where: { postId } });
  return NextResponse.json({ success: true, liked, count });
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { postId } = await request.json();
    if (!postId || typeof postId !== "string") {
      return NextResponse.json({ error: "postId is required" }, { status: 400 });
    }

    try {
      await prisma.like.create({
        data: {
          postId,
          userId: auth.user.id,
        },
      });
    } catch (error: any) {
      if (error?.code !== "P2002") {
        throw error;
      }
      // unique constraint hit → already liked; treat as success
    }

    return respondWithCount(postId, true);
  } catch (error) {
    console.error("Like failed", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { postId } = await request.json();
    if (!postId || typeof postId !== "string") {
      return NextResponse.json({ error: "postId is required" }, { status: 400 });
    }

    try {
      await prisma.like.delete({
        where: {
          userId_postId: {
            userId: auth.user.id,
            postId,
          },
        },
      });
    } catch (error: any) {
      if (error?.code !== "P2025") {
        throw error;
      }
      // not found → already unliked; ignore
    }

    return respondWithCount(postId, false);
  } catch (error) {
    console.error("Unlike failed", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
