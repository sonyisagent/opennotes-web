import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import ProfileHeader from "@/components/ProfileHeader";
import PostGrid from "@/components/PostGrid";
import { authOptions } from "@/lib/auth";

interface PublicProfilePageProps {
  params: Promise<{ username: string }>;
}

export default async function PublicProfilePage({ params }: PublicProfilePageProps) {
  const { username } = await params;
  const session = await getServerSession(authOptions);
  const viewerId = session?.user?.id ?? null;

  const user = await prisma.user.findUnique({
    where: { username },
    include: {
      posts: {
        orderBy: { createdAt: "desc" },
        take: 12,
        select: {
          id: true,
          caption: true,
          category: true,
          createdAt: true,
          images: { select: { id: true, imageUrl: true } },
          _count: { select: { likes: true, comments: true } },
        },
      },
      _count: {
        select: {
          followers: true,
          following: true,
        },
      },
    },
  });

  if (!user) {
    notFound();
  }

  const allowMessaging = viewerId && user.id !== viewerId;
  const messageHref = allowMessaging ? `/notifications?compose=${user.username}` : undefined;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <ProfileHeader
        user={user}
        postCount={user.posts.length}
        followerCount={user._count.followers}
        followingCount={user._count.following}
        showEditButton={false}
        messageHref={messageHref}
      />

      <section>
        <h2 className="text-xl font-semibold mb-4">Recent posts</h2>
        <PostGrid posts={user.posts} />
      </section>
    </div>
  );
}
