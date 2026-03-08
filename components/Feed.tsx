import PostCard from "./PostCard";

const mockPosts = [
  {
    id: 1,
    username: "traveler_jane",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=traveler_jane",
    location: "Kyoto, Japan",
    imageUrl: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    caption: "Cherry blossoms in full bloom at Maruyama Park. Absolutely magical!",
    likes: 1245,
    comments: 89,
    timeAgo: "2 hours ago",
    category: "japan",
  },
  {
    id: 2,
    username: "wanderlust_bob",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=wanderlust_bob",
    location: "Swiss Alps",
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    caption: "Morning hike with breathtaking views. The air is so crisp up here.",
    likes: 876,
    comments: 42,
    timeAgo: "5 hours ago",
    category: "hiking",
  },
  {
    id: 3,
    username: "city_explorer",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=city_explorer",
    location: "New York City",
    imageUrl: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    caption: "Sunset over the skyline from Brooklyn Bridge.",
    likes: 2100,
    comments: 120,
    timeAgo: "1 day ago",
    category: "city",
  },
  {
    id: 4,
    username: "beach_lover",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=beach_lover",
    location: "Bali, Indonesia",
    imageUrl: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    caption: "Perfect waves for surfing at Uluwatu.",
    likes: 543,
    comments: 31,
    timeAgo: "2 days ago",
    category: "beach",
  },
];

export default function Feed() {
  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="space-y-8">
        {mockPosts.map((post) => (
          <PostCard
            key={post.id}
            username={post.username}
            avatarUrl={post.avatarUrl}
            location={post.location}
            imageUrl={post.imageUrl}
            caption={post.caption}
            likes={post.likes}
            comments={post.comments}
            timeAgo={post.timeAgo}
            category={post.category}
          />
        ))}
      </div>
    </div>
  );
}