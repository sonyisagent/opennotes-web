import Link from "next/link";
import { FaHome, FaPlusSquare, FaCompass, FaHeart, FaUser, FaSearch } from "react-icons/fa";

export default function Navbar() {
  // For now, assume user is logged in (UI only)
  const isLoggedIn = true;

  return (
    <nav className="sticky top-0 z-50 bg-white border-b">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="text-2xl font-bold text-indigo-600">
              OpenNotes
            </Link>
          </div>

          {/* Search (desktop) */}
          <div className="hidden md:flex flex-1 max-w-xl mx-8">
            <div className="relative w-full">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                placeholder="Search posts, people, hashtags..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Nav icons */}
          <div className="flex items-center space-x-6">
            <Link href="/feed" className="text-gray-700 hover:text-indigo-600">
              <FaHome className="h-6 w-6" />
            </Link>
            <Link href="/create" className="text-gray-700 hover:text-indigo-600">
              <FaPlusSquare className="h-6 w-6" />
            </Link>
            <Link href="/explore" className="text-gray-700 hover:text-indigo-600">
              <FaCompass className="h-6 w-6" />
            </Link>
            <Link href="/notifications" className="text-gray-700 hover:text-indigo-600">
              <FaHeart className="h-6 w-6" />
            </Link>
            <Link href="/profile" className="text-gray-700 hover:text-indigo-600">
              <FaUser className="h-6 w-6" />
            </Link>
          </div>
        </div>

        {/* Mobile search */}
        <div className="md:hidden py-3">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full"
            />
          </div>
        </div>
      </div>
    </nav>
  );
}