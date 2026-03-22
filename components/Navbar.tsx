import Link from "next/link";
import { FaHome, FaPlusSquare, FaInbox } from "react-icons/fa";
import { SearchBar } from "@/components/SearchBar";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function Navbar() {
  const session = await getServerSession(authOptions);
  const user = session?.user;
  const avatarFallbackSeed = user?.email || user?.name || "guest";
  const avatarSrc =
    user?.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(avatarFallbackSeed)}`;
  const unreadMessages = user
    ? await prisma.message.count({ where: { recipientId: user.id, isRead: false } })
    : 0;

  return (
    <nav className="sticky top-0 z-50 bg-white border-b shadow-sm">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3" aria-label="OpenNotes home">
            <span className="text-2xl font-bold text-[#ff3b30] tracking-tight">OpenNotes</span>
            <img
              src="/opennotes-logo.png"
              alt="OpenNotes logo"
              className="h-12 w-12 rounded-2xl shadow-sm"
            />
          </Link>

          <div className="hidden md:flex flex-1 max-w-xl mx-8">
            <SearchBar placeholder="Search posts, people, hashtags..." inputClassName="w-full" />
          </div>

          <div className="flex items-center space-x-4">
            <Link href="/feed" className="text-gray-700 hover:text-indigo-600">
              <FaHome className="h-6 w-6" />
            </Link>
            <Link href="/create" className="text-gray-700 hover:text-indigo-600">
              <FaPlusSquare className="h-6 w-6" />
            </Link>
            <Link href="/notifications" className="relative text-gray-700 hover:text-indigo-600">
              <FaInbox className="h-6 w-6" />
              {unreadMessages > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex h-2.5 w-2.5 rounded-full bg-red-500 border-2 border-white" />
              )}
            </Link>

            {user ? (
              <div className="flex items-center gap-3">
                <Link href="/profile" className="flex items-center gap-2">
                  <img
                    src={avatarSrc}
                    alt={user.name || user.email || "Profile"}
                    className="h-10 w-10 rounded-full border"
                  />
                </Link>
                <form action="/api/auth/signout" method="post">
                  <button className="text-sm text-gray-600 hover:text-indigo-600">Log out</button>
                </form>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="text-sm font-semibold bg-indigo-600 text-white px-4 py-2 rounded-full hover:bg-indigo-700"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="md:hidden py-3">
          <SearchBar placeholder="Search..." />
        </div>
      </div>
    </nav>
  );
}
