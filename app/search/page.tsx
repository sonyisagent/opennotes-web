import Link from "next/link";
import { Category } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import PostGrid from "@/components/PostGrid";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "" } = await searchParams;
  const term = q.trim();
  const normalizedTerm = term.toLowerCase();
  const CATEGORY_OPTIONS: Category[] = ["beach", "city", "food", "hiking", "mountain", "culture", "other"];
  const categoryMatch = CATEGORY_OPTIONS.includes(normalizedTerm as Category)
    ? (normalizedTerm as Category)
    : null;

  if (!term) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <h1 className="text-3xl font-bold">Search</h1>
        <p className="text-gray-600">Enter a keyword to find posts or travelers.</p>
      </div>
    );
  }

  const postFilters: any[] = [
    { caption: { contains: term, mode: "insensitive" } },
    {
      hashtags: {
        some: { hashtag: { tag: { contains: term.replace(/^#/, ""), mode: "insensitive" } } },
      },
    },
    { author: { username: { contains: term, mode: "insensitive" } } },
  ];
  if (categoryMatch) {
    postFilters.push({ category: categoryMatch });
  }

  const [posts, users] = await Promise.all([
    prisma.post.findMany({
      where: {
        OR: postFilters,
        isDraft: false,
        isPrivate: false,
      },
      orderBy: { createdAt: "desc" },
      take: 12,
      select: {
        id: true,
        caption: true,
        category: true,
        createdAt: true,
        images: { select: { imageUrl: true } },
        _count: { select: { likes: true, comments: true } },
      },
    }),
    prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: term, mode: "insensitive" } },
          { location: { contains: term, mode: "insensitive" } },
          { bio: { contains: term, mode: "insensitive" } },
        ],
      },
      take: 10,
      select: {
        username: true,
        avatarUrl: true,
        bio: true,
        location: true,
      },
    }),
  ]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-12">
      <div>
        <h1 className="text-3xl font-bold">Search results</h1>
        <p className="text-gray-600 mt-2">Showing matches for “{term}”.</p>
      </div>

      {users.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">People</h2>
          <ul className="space-y-3">
            {users.map((user) => (
              <li key={user.username} className="flex items-center gap-3">
                <img
                  src={
                    user.avatarUrl ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.username)}`
                  }
                  alt={user.username}
                  className="h-10 w-10 rounded-full border"
                />
                <div>
                  <Link href={`/users/${user.username}`} className="font-semibold hover:underline">
                    {user.username}
                  </Link>
                  {user.bio && <p className="text-sm text-gray-500">{user.bio}</p>}
                  {user.location && <p className="text-xs text-gray-400">{user.location}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {posts.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold mb-4">Posts</h2>
          <PostGrid posts={posts as any} />
        </section>
      )}

      {users.length === 0 && posts.length === 0 && (
        <p className="text-gray-500">No matches yet—try another keyword.</p>
      )}
    </div>
  );
}
