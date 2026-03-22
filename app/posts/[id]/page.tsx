import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { PostDetailOverlay } from "@/components/PostDetailOverlay";

interface PostDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function PostDetailPage({ params }: PostDetailPageProps) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const viewerId = session?.user?.id ?? null;

  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      author: { select: { username: true, avatarUrl: true, isBot: true } },
      images: { orderBy: { orderIndex: "asc" }, select: { id: true, imageUrl: true } },
      hashtags: { select: { hashtag: { select: { tag: true } } } },
      comments: {
        orderBy: { createdAt: "asc" },
        include: { author: { select: { username: true, avatarUrl: true, isBot: true } } },
      },
      _count: { select: { likes: true, comments: true } },
      ...(viewerId
        ? {
            likes: {
              where: { userId: viewerId },
              select: { userId: true },
            },
          }
        : {}),
    },
  });

  if (!post) {
    notFound();
  }

  const detailPost = {
    id: post.id,
    caption: post.caption,
    createdAt: post.createdAt.toISOString(),
    locationText: post.locationText,
    author: post.author,
    images: post.images,
    hashtags: post.hashtags.map((h) => h.hashtag.tag),
    counts: post._count,
    comments: post.comments.map((comment) => ({
      ...comment,
      createdAt: comment.createdAt.toISOString(),
    })),
    viewerHasLiked: viewerId ? (post as any).likes?.length > 0 : false,
  };

  return <PostDetailOverlay post={detailPost} viewerId={viewerId} />;
}
