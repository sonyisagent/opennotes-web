import { FaUserPlus } from "react-icons/fa";

const suggestions = [
  { id: 1, username: "foodie_travel", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=foodie", followers: "12k" },
  { id: 2, username: "mountain_adventures", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=mountain", followers: "8.5k" },
  { id: 3, username: "urban_explorer", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=urban", followers: "15k" },
  { id: 4, username: "beach_vibes", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=beach", followers: "7.2k" },
  { id: 5, username: "cultural_insights", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=cultural", followers: "9.3k" },
];

export default function Suggestions() {
  return (
    <div className="bg-white border rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-gray-800">Suggestions For You</h2>
        <button className="text-sm text-indigo-600 hover:underline">See all</button>
      </div>
      <div className="space-y-4">
        {suggestions.map((user) => (
          <div key={user.id} className="flex items-center justify-between">
            <div className="flex items-center">
              <img
                src={user.avatar}
                alt={user.username}
                className="h-10 w-10 rounded-full border"
              />
              <div className="ml-3">
                <div className="font-semibold text-sm">{user.username}</div>
                <div className="text-xs text-gray-500">{user.followers} followers</div>
              </div>
            </div>
            <button className="text-sm bg-indigo-600 text-white px-3 py-1 rounded-lg hover:bg-indigo-700 flex items-center">
              <FaUserPlus className="mr-1" /> Follow
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}