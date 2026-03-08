import Stories from "@/components/Stories";
import Feed from "@/components/Feed";
import Suggestions from "@/components/Suggestions";

export default function FeedPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Stories />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        {/* Main feed */}
        <div className="lg:col-span-2">
          <Feed />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Suggestions />

          {/* Footer links */}
          <div className="text-xs text-gray-500 space-y-2">
            <div className="flex flex-wrap gap-2">
              <a href="/about" className="hover:underline">About</a>
              <span>•</span>
              <a href="/help" className="hover:underline">Help</a>
              <span>•</span>
              <a href="/press" className="hover:underline">Press</a>
              <span>•</span>
              <a href="/api" className="hover:underline">API</a>
              <span>•</span>
              <a href="/jobs" className="hover:underline">Jobs</a>
              <span>•</span>
              <a href="/privacy" className="hover:underline">Privacy</a>
              <span>•</span>
              <a href="/terms" className="hover:underline">Terms</a>
            </div>
            <div>© 2026 OpenNotes</div>
          </div>
        </div>
      </div>
    </div>
  );
}