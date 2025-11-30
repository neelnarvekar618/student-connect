import { VideoGrid } from "./VideoGrid";
import { VideoControls } from "./VideoControls";
import { useWebRTC } from "@/hooks/useWebRTC";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Video } from "lucide-react";

interface VideoCallRoomProps {
  roomId: string;
  roomName: string;
}

export const VideoCallRoom = ({ roomId, roomName }: VideoCallRoomProps) => {
  const {
    localStream,
    participants,
    isAudioEnabled,
    isVideoEnabled,
    isScreenSharing,
    isCallActive,
    startCall,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
    leaveCall,
  } = useWebRTC(roomId);

  if (!isCallActive) {
    return (
      <Card className="p-8 text-center space-y-4">
        <div className="flex justify-center">
          <div className="p-4 rounded-full bg-primary/10">
            <Video className="w-12 h-12 text-primary" />
          </div>
        </div>
        <div>
          <h3 className="text-xl font-bold mb-2">Ready to join {roomName}?</h3>
          <p className="text-muted-foreground mb-6">
            Start a video call to collaborate with your study group
          </p>
        </div>
        <Button size="lg" onClick={startCall} className="gap-2">
          <Video className="w-5 h-5" />
          Join Video Call
        </Button>
        <p className="text-xs text-muted-foreground">
          Make sure your camera and microphone are working
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Video Grid */}
      <VideoGrid participants={participants} localStream={localStream} />

      {/* Controls */}
      <div className="flex justify-center">
        <Card className="p-4 inline-flex">
          <VideoControls
            isAudioEnabled={isAudioEnabled}
            isVideoEnabled={isVideoEnabled}
            isScreenSharing={isScreenSharing}
            onToggleAudio={toggleAudio}
            onToggleVideo={toggleVideo}
            onToggleScreenShare={toggleScreenShare}
            onLeaveCall={leaveCall}
          />
        </Card>
      </div>

      {/* Info Banner */}
      <Card className="p-4 bg-muted/50">
        <p className="text-sm text-center text-muted-foreground">
          <strong>Note:</strong> This is the frontend WebRTC setup. To enable full video calling,
          connect this to your Node.js backend with Socket.io for signaling.
        </p>
      </Card>
    </div>
  );
};
