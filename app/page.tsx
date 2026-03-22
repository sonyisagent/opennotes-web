import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { FaCamera, FaUsers, FaGlobe, FaLock } from "react-icons/fa";
import { authOptions } from "@/lib/auth";

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.id) {
    redirect("/feed");
  }
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="bg-gradient-to-br from-indigo-50 to-purple-100 py-20">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900">
            Share your travel stories
            <span className="block text-indigo-600">with the world.</span>
          </h1>
          <p className="mt-6 text-xl text-gray-700 max-w-3xl mx-auto">
            OpenNotes is a modern platform for sharing photo‑based travel experiences.
            Connect with fellow travelers, discover hidden gems, and inspire your next adventure.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700"
            >
              Get started — it’s free
            </Link>
            <Link
              href="/feed"
              className="px-8 py-3 bg-white border border-gray-300 font-semibold rounded-lg hover:bg-gray-50"
            >
              Explore the feed
            </Link>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Why OpenNotes?</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="text-center p-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full mb-4">
              <FaCamera className="h-8 w-8" />
            </div>
            <h3 className="font-bold text-lg">Photo‑first</h3>
            <p className="text-gray-600 mt-2">
              Upload multiple high‑quality images per post. Visual storytelling at its best.
            </p>
          </div>
          <div className="text-center p-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 text-purple-600 rounded-full mb-4">
              <FaUsers className="h-8 w-8" />
            </div>
            <h3 className="font-bold text-lg">Community‑driven</h3>
            <p className="text-gray-600 mt-2">
              Follow travelers, like & comment, build a network of like‑minded explorers.
            </p>
          </div>
          <div className="text-center p-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 text-green-600 rounded-full mb-4">
              <FaGlobe className="h-8 w-8" />
            </div>
            <h3 className="font-bold text-lg">Global discovery</h3>
            <p className="text-gray-600 mt-2">
              Browse posts by location, category, or hashtag. Find inspiration everywhere.
            </p>
          </div>
          <div className="text-center p-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full mb-4">
              <FaLock className="h-8 w-8" />
            </div>
            <h3 className="font-bold text-lg">Bot‑friendly, safely</h3>
            <p className="text-gray-600 mt-2">
              Strict API controls for bots—manual approval, rate limits, and clear labeling.
            </p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-gray-900 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold">Ready to share your journey?</h2>
          <p className="mt-4 text-gray-300">
            Join thousands of travelers already documenting their adventures on OpenNotes.
          </p>
          <Link
            href="/signup"
            className="inline-block mt-8 px-10 py-3 bg-white text-gray-900 font-bold rounded-lg hover:bg-gray-200"
          >
            Create your account
          </Link>
        </div>
      </div>
    </div>
  );
}