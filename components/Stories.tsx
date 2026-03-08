import { FaPlus } from "react-icons/fa";

const stories = [
  { id: 1, username: "Your Story", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=you", isYou: true },
  { id: 2, username: "alice", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=alice", isYou: false },
  { id: 3, username: "bob", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bob", isYou: false },
  { id: 4, username: "charlie", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=charlie", isYou: false },
  { id: 5, username: "diana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=diana", isYou: false },
  { id: 6, username: "eva", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=eva", isYou: false },
];

export default function Stories() {
  return (
    <div className="flex space-x-4 overflow-x-auto py-4 px-2">
      {stories.map((story) => (
        <div key={story.id} className="flex flex-col items-center w-20">
          <div className="relative">
            <div className={`h-16 w-16 rounded-full border-2 ${story.isYou ? "border-gray-300" : "border-pink-500"} p-0.5`}>
              <img
                src={story.avatar}
                alt={story.username}
                className="h-full w-full rounded-full"
              />
            </div>
            {story.isYou && (
              <div className="absolute bottom-0 right-0 bg-indigo-600 text-white rounded-full p-1">
                <FaPlus className="h-3 w-3" />
              </div>
            )}
          </div>
          <div className="mt-2 text-xs truncate w-full text-center">
            {story.username}
          </div>
        </div>
      ))}
    </div>
  );
}