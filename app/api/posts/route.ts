import { NextRequest, NextResponse } from "next/server";
import { Category } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth-helper";

const CATEGORY_VALUES = new Set(Object.values(Category));

function normalizeHashtags(tags: string[] = []) {
  const unique = new Set<string>();
  for (const tag of tags) {
    const cleaned = tag.replace(/^#/, "").trim().toLowerCase();
    if (cleaned) {
      unique.add(cleaned);
    }
  }
  return Array.from(unique);
}

export async function GET() {
  const posts = await prisma.post.findMany({
    where: {
      isDraft: false,
      isPrivate: false,
    },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      author: {
        select: {
          id: true,
          username: true,
          avatarUrl: true,
          isBot: true,
        },
      },
      images: {
        orderBy: { orderIndex: "asc" },
        select: { id: true, imageUrl: true, orderIndex: true },
      },
      hashtags: {
        select: {
          hashtag: {
            select: { tag: true },
          },
        },
      },
      _count: {
        select: { likes: true, comments: true },
      },
    },
  });

  const serialized = posts.map((post) => ({
    id: post.id,
    caption: post.caption,
    author: post.author,
    locationText: post.locationText,
    lat: post.lat,
    lng: post.lng,
    category: post.category,
    isPrivate: post.isPrivate,
    createdAt: post.createdAt,
    images: post.images,
    hashtags: post.hashtags.map((h) => h.hashtag.tag),
    counts: post._count,
  }));

  return NextResponse.json(serialized);
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const caption = body.caption?.trim();
    const imageUrls: string[] = body.imageUrls;
    const hashtags = normalizeHashtags(body.hashtags || body.tags);

    if (!caption) {
      return NextResponse.json({ error: "Caption is required" }, { status: 400 });
    }

    if (!Array.isArray(imageUrls) || imageUrls.length === 0) {
      return NextResponse.json({ error: "At least one image is required" }, { status: 400 });
    }

    const location = body.location;
    let locationText: string | null = null;
    let lat: number | undefined;
    let lng: number | undefined;

    if (typeof location === "string") {
      locationText = location;
    } else if (location && typeof location === "object") {
      locationText = location.text ?? null;
      if (typeof location.lat === "number") lat = location.lat;
      if (typeof location.lng === "number") lng = location.lng;
    }

    const category =
      typeof body.category === "string" && CATEGORY_VALUES.has(body.category)
        ? (body.category as Category)
        : undefined;

    const post = await prisma.post.create({
      data: {
        caption,
        authorId: auth.user.id,
        locationText,
        lat,
        lng,
        category,
        isPrivate: Boolean(body.isPrivate),
        isDraft: Boolean(body.isDraft),
        images: {
          create: imageUrls.map((url: string, index: number) => ({
            imageUrl: url,
            orderIndex: index,
          })),
        },
        hashtags: hashtags.length
          ? {
              create: hashtags.map((tag) => ({
                hashtag: {
                  connectOrCreate: {
                    where: { tag },
                    create: { tag },
                  },
                },
              })),
            }
          : undefined,
      },
      include: {
        author: {
          select: { id: true, username: true, avatarUrl: true },
        },
        images: true,
        hashtags: {
          select: {
            hashtag: { select: { tag: true } },
          },
        },
      },
    });

    return NextResponse.json({
      id: post.id,
      caption: post.caption,
      author: post.author,
      locationText: post.locationText,
      lat: post.lat,
      lng: post.lng,
      category: post.category,
      isPrivate: post.isPrivate,
      isDraft: post.isDraft,
      createdAt: post.createdAt,
      images: post.images,
      hashtags: post.hashtags.map((h) => h.hashtag.tag),
    });
  } catch (error) {
    console.error("Post creation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
