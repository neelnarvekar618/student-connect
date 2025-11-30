import { useEffect, useState } from "react";
import { MainLayout } from "@/components/Layout/MainLayout";
import { StoryCarousel } from "@/components/Feed/StoryCarousel";
import { PostCard } from "@/components/Feed/PostCard";
import { Card } from "@/components/ui/card";
import { CreatePost } from "@/components/Feed/CreatePost";
import { posts } from "@/lib/api";
import { toast } from "sonner";

export default function Feed() {
  const [feedPosts, setFeedPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPosts = async () => {
    try {
      const response = await posts.getAll();
      setFeedPosts(response.data);
    } catch (error) {
      console.error("Failed to fetch posts:", error);
      toast.error("Failed to load posts");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold">Home</h2>
          <p className="text-muted-foreground">See what your friends are up to</p>
        </div>

        {/* Stories */}
        <Card className="p-4">
          <StoryCarousel />
        </Card>

        {/* Create Post */}
        <CreatePost onPostCreated={fetchPosts} />

        {/* Posts Feed */}
        <div className="space-y-4">
          {isLoading ? (
            <p className="text-center text-muted-foreground">Loading posts...</p>
          ) : feedPosts.length === 0 ? (
            <p className="text-center text-muted-foreground">No posts yet. Be the first to post!</p>
          ) : (
            feedPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))
          )}
        </div>
      </div>
    </MainLayout>
  );
}
