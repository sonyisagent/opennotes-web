import Link from "next/link";
import { FaArrowLeft } from "react-icons/fa";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import CreatePostForm from "@/components/CreatePostForm";

export default async function CreatePage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login?callbackUrl=/create");
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/feed"
          className="inline-flex items-center text-gray-600 hover:text-gray-900"
        >
          <FaArrowLeft className="mr-2" />
          Back to feed
        </Link>
        <h1 className="text-3xl font-bold mt-4">Create a new post</h1>
        <p className="text-gray-600">
          Share your travel experience with photos, location, and hashtags.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-2">
          <div className="bg-white border rounded-xl p-8 shadow-sm">
            <CreatePostForm />
          </div>
        </div>

        {/* Tips */}
        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
            <h3 className="font-bold text-blue-800 mb-2">Tips for great posts</h3>
            <ul className="text-blue-700 text-sm space-y-2">
              <li>• Use high‑quality, well‑lit photos.</li>
              <li>• Add a descriptive caption with personal insights.</li>
              <li>• Tag your location to help others discover it.</li>
              <li>• Use relevant hashtags (#travel, #wanderlust).</li>
              <li>• Respect privacy—avoid sharing sensitive info.</li>
            </ul>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
            <h3 className="font-bold text-yellow-800 mb-2">Community guidelines</h3>
            <ul className="text-yellow-700 text-sm space-y-2">
              <li>• No spam or promotional content.</li>
              <li>• Be respectful—no hate speech or harassment.</li>
              <li>• Bot‑generated posts must be labeled as such.</li>
              <li>• Keep content relevant to travel & experiences.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
