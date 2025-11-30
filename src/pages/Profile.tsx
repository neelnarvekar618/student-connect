import { useEffect, useState } from "react";
import { MainLayout } from "@/components/Layout/MainLayout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Settings, MapPin, Calendar } from "lucide-react";
import { PostCard } from "@/components/Feed/PostCard";
import { useNavigate } from "react-router-dom";
import { auth, posts } from "@/lib/api";
import { toast } from "sonner";

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const [userResponse, postsResponse] = await Promise.all([
          auth.me(),
          posts.getAll(),
        ]);
        setUser(userResponse.data);
        // Filter posts by current user
        const myPosts = postsResponse.data.filter(
          (post: any) => post.userId === userResponse.data.id
        );
        setUserPosts(myPosts);
      } catch (error) {
        console.error("Failed to fetch user data:", error);
        toast.error("Failed to load profile");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, []);

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </MainLayout>
    );
  }

  if (!user) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Failed to load profile</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Profile Header */}
        <Card className="p-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Avatar */}
            <Avatar className="w-24 h-24 md:w-32 md:h-32">
              <AvatarImage src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} alt={user.name} />
              <AvatarFallback className="text-2xl">{user.name?.[0] || 'U'}</AvatarFallback>
            </Avatar>

            {/* Info */}
            <div className="flex-1 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold">{user.name}</h2>
                  <p className="text-muted-foreground">@{user.username}</p>
                </div>
                <Button variant="outline" className="gap-2" onClick={() => navigate("/settings/profile")}>
                  <Settings className="w-4 h-4" />
                  Edit Profile
                </Button>
              </div>

              {/* Stats */}
              <div className="flex gap-6">
                <div>
                  <p className="font-bold text-lg">0</p>
                  <p className="text-sm text-muted-foreground">Followers</p>
                </div>
                <div>
                  <p className="font-bold text-lg">0</p>
                  <p className="text-sm text-muted-foreground">Following</p>
                </div>
                <div>
                  <p className="font-bold text-lg">{userPosts.length}</p>
                  <p className="text-sm text-muted-foreground">Posts</p>
                </div>
              </div>

              {/* Bio */}
              {user.bio && <p className="text-sm">{user.bio}</p>}

              {/* Details */}
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                {user.college && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <span>{user.college}</span>
                  </div>
                )}
                {user.major && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{user.major}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Content Tabs */}
        <Tabs defaultValue="posts" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="posts" className="flex-1">Posts</TabsTrigger>
            <TabsTrigger value="saved" className="flex-1">Saved</TabsTrigger>
          </TabsList>

          <TabsContent value="posts" className="space-y-4 mt-6">
            {userPosts.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">No posts yet</p>
              </Card>
            ) : (
              userPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))
            )}
          </TabsContent>

          <TabsContent value="saved" className="space-y-4 mt-6">
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No saved posts yet</p>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
