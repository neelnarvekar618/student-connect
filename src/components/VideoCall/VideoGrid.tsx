import { useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "@/lib/mockData";
import { Mic, MicOff, Video, VideoOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface Participant {
  user: User;
  stream: MediaStream | null;
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isScreenSharing?: boolean;
}

interface VideoGridProps {
  participants: Participant[];
  localStream: MediaStream | null;
}

export const VideoGrid = ({ participants, localStream }: VideoGridProps) => {
  const getGridCols = () => {
    const count = participants.length + (localStream ? 1 : 0);
    if (count === 1) return "grid-cols-1";
    if (count === 2) return "grid-cols-2";
    if (count <= 4) return "grid-cols-2";
    if (count <= 6) return "grid-cols-3";
    return "grid-cols-4";
  };

  return (
    <div className={cn("grid gap-4", getGridCols())}>
      {/* Local stream */}
      {localStream && (
        <VideoTile
          stream={localStream}
          isLocal={true}
          isAudioEnabled={localStream.getAudioTracks()[0]?.enabled ?? false}
          isVideoEnabled={localStream.getVideoTracks()[0]?.enabled ?? false}
          label="You"
        />
      )}

      {/* Remote participants */}
      {participants.map((participant) => (
        <VideoTile
          key={participant.user.id}
          stream={participant.stream}
          user={participant.user}
          isAudioEnabled={participant.isAudioEnabled}
          isVideoEnabled={participant.isVideoEnabled}
          isScreenSharing={participant.isScreenSharing}
          label={participant.user.name}
        />
      ))}
    </div>
  );
};

interface VideoTileProps {
  stream: MediaStream | null;
  user?: User;
  isLocal?: boolean;
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isScreenSharing?: boolean;
  label: string;
}

const VideoTile = ({
  stream,
  user,
  isLocal,
  isAudioEnabled,
  isVideoEnabled,
  isScreenSharing,
  label,
}: VideoTileProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <Card className="relative aspect-video overflow-hidden bg-muted">
      {/* Video element */}
      {isVideoEnabled && stream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          className={cn(
            "w-full h-full object-cover",
            isLocal && "scale-x-[-1]" // Mirror local video
          )}
        />
      ) : (
        // Avatar fallback when video is off
        <div className="w-full h-full flex items-center justify-center">
          {user ? (
            <Avatar className="w-24 h-24">
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback className="text-3xl">{user.name[0]}</AvatarFallback>
            </Avatar>
          ) : (
            <Avatar className="w-24 h-24">
              <AvatarFallback className="text-3xl">You</AvatarFallback>
            </Avatar>
          )}
        </div>
      )}

      {/* Overlay with user info */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-white font-medium text-sm">{label}</span>
            {isScreenSharing && (
              <span className="text-xs bg-accent text-accent-foreground px-2 py-0.5 rounded">
                Sharing Screen
              </span>
            )}
          </div>

          {/* Audio/Video status */}
          <div className="flex items-center gap-2">
            {!isAudioEnabled && (
              <div className="bg-destructive text-destructive-foreground p-1.5 rounded-full">
                <MicOff className="w-3 h-3" />
              </div>
            )}
            {!isVideoEnabled && (
              <div className="bg-destructive text-destructive-foreground p-1.5 rounded-full">
                <VideoOff className="w-3 h-3" />
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};
