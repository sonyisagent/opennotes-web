import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ProfileHeader from "@/components/ProfileHeader";
import ProfileTabs from "@/components/ProfileTabs";
import PostGrid from "@/components/PostGrid";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/login");
  }
  const userId = session.user.id;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      posts: {
        select: {
          id: true,
          caption: true,
          category: true,
          createdAt: true,
          images: { select: { id: true, imageUrl: true } },
          _count: { select: { likes: true, comments: true } },
        },
        orderBy: { createdAt: "desc" },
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
    redirect("/login");
  }

  const postCount = user.posts.length;
  const followerCount = user._count.followers;
  const followingCount = user._count.following;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <ProfileHeader
        user={user}
        postCount={postCount}
        followerCount={followerCount}
        followingCount={followingCount}
      />
      <ProfileTabs />
      <PostGrid posts={user.posts} />
    </div>
  );
}