import Link from "next/link";
import { FaHome, FaCompass, FaPlusSquare, FaUser, FaSignInAlt } from "react-icons/fa";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-md">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-lg bg-indigo-600" />
          <Link href="/" className="text-2xl font-bold text-gray-900">
            OpenNotes
          </Link>
          <span className="hidden md:inline text-sm text-gray-500 ml-2">
            Share your travel stories
          </span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6">
          <Link href="/feed" className="flex items-center space-x-2 text-gray-700 hover:text-indigo-600">
            <FaHome />
            <span>Feed</span>
          </Link>
          <Link href="/explore" className="flex items-center space-x-2 text-gray-700 hover:text-indigo-600">
            <FaCompass />
            <span>Explore</span>
          </Link>
          <Link href="/create" className="flex items-center space-x-2 text-gray-700 hover:text-indigo-600">
            <FaPlusSquare />
            <span>Create</span>
          </Link>
          <Link href="/profile" className="flex items-center space-x-2 text-gray-700 hover:text-indigo-600">
            <FaUser />
            <span>Profile</span>
          </Link>
        </nav>

        {/* Auth buttons */}
        <div className="flex items-center space-x-4">
          <Link
            href="/login"
            className="px-4 py-2 text-gray-700 hover:text-indigo-600 font-medium"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
          >
            Sign up
          </Link>
        </div>
      </div>
    </header>
  );
}