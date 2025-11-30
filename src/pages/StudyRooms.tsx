import { useEffect, useState } from "react";
import { MainLayout } from "@/components/Layout/MainLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { rooms as roomsApi } from "@/lib/api";
import { Plus, Users, Lock, Globe, Video, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";

export default function StudyRooms() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<any[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    isPrivate: false,
  });

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    }
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const response = await roomsApi.getAll();
      setRooms(response.data);
    } catch (error) {
      console.error("Failed to fetch rooms:", error);
      toast.error("Failed to load rooms");
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await roomsApi.create(formData);
      toast.success("Room created successfully!");
      setIsCreateOpen(false);
      setFormData({ name: "", description: "", isPrivate: false });
      fetchRooms();
    } catch (error) {
      console.error("Failed to create room:", error);
      toast.error("Failed to create room");
    }
  };

  const handleJoinRoom = async (roomId: string) => {
    try {
      await roomsApi.join(roomId);
      toast.success("Joined room!");
      fetchRooms();
    } catch (error: any) {
      console.error("Failed to join room:", error);
      toast.error(error.response?.data?.error || "Failed to join room");
    }
  };

  const handleLeaveRoom = async (roomId: string) => {
    try {
      await roomsApi.leave(roomId);
      toast.success("Left room");
      fetchRooms();
    } catch (error) {
      console.error("Failed to leave room:", error);
      toast.error("Failed to leave room");
    }
  };

  const isUserInRoom = (room: any) => {
    return room.members?.some((m: any) => m.userId === currentUser?.id);
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Study Rooms</h2>
            <p className="text-muted-foreground">Collaborate with your study groups</p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Create Room
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Study Room</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateRoom} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Room Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., CS101 Study Group"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="What's this room about?"
                    rows={3}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="private">Private Room</Label>
                  <Switch
                    id="private"
                    checked={formData.isPrivate}
                    onCheckedChange={(checked) => setFormData({ ...formData, isPrivate: checked })}
                  />
                </div>
                <Button type="submit" className="w-full">Create Room</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Rooms Grid */}
        {rooms.length === 0 ? (
          <Card className="p-12 text-center">
            <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No study rooms yet</h3>
            <p className="text-muted-foreground mb-4">
              Create the first study room and invite others to join!
            </p>
            <Button onClick={() => setIsCreateOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Room
            </Button>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {rooms.map((room) => {
              const isMember = isUserInRoom(room);
              return (
                <Card key={room.id} className="p-6 hover-lift">
                  {/* Room Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-bold text-lg">{room.name}</h3>
                        <Badge variant={room.isPrivate ? "secondary" : "outline"} className="gap-1">
                          {room.isPrivate ? (
                            <>
                              <Lock className="w-3 h-3" />
                              Private
                            </>
                          ) : (
                            <>
                              <Globe className="w-3 h-3" />
                              Public
                            </>
                          )}
                        </Badge>
                      </div>
                      {room.description && (
                        <p className="text-sm text-muted-foreground">{room.description}</p>
                      )}
                    </div>
                  </div>

                  {/* Members */}
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        {room.members?.length || 0} members
                      </span>
                    </div>
                    <div className="flex -space-x-2">
                      {room.members?.slice(0, 5).map((member: any) => (
                        <Avatar
                          key={member.id}
                          className="w-8 h-8 border-2 border-background"
                        >
                          <AvatarImage src={member.user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${member.user.name}`} />
                          <AvatarFallback>{member.user.name[0]}</AvatarFallback>
                        </Avatar>
                      ))}
                      {room.members?.length > 5 && (
                        <div className="w-8 h-8 rounded-full bg-muted border-2 border-background flex items-center justify-center text-xs font-medium">
                          +{room.members.length - 5}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <span className="text-xs text-muted-foreground">
                      Created by {room.creator.name}
                    </span>
                    <div className="flex gap-2">
                      {isMember ? (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-2"
                            onClick={() => navigate(`/study-rooms/${room.id}/call`)}
                          >
                            <Video className="w-4 h-4" />
                            Join Call
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-2"
                            onClick={() => handleLeaveRoom(room.id)}
                          >
                            <LogOut className="w-4 h-4" />
                            Leave
                          </Button>
                        </>
                      ) : (
                        <Button size="sm" onClick={() => handleJoinRoom(room.id)}>
                          Join Room
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
