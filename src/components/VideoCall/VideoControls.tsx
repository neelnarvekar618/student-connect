import { Button } from "@/components/ui/button";
import { Mic, MicOff, Video, VideoOff, Monitor, PhoneOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface VideoControlsProps {
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isScreenSharing: boolean;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onLeaveCall: () => void;
}

export const VideoControls = ({
  isAudioEnabled,
  isVideoEnabled,
  isScreenSharing,
  onToggleAudio,
  onToggleVideo,
  onToggleScreenShare,
  onLeaveCall,
}: VideoControlsProps) => {
  return (
    <div className="flex items-center justify-center gap-3">
      {/* Audio toggle */}
      <Button
        size="lg"
        variant={isAudioEnabled ? "secondary" : "destructive"}
        className="rounded-full w-14 h-14"
        onClick={onToggleAudio}
      >
        {isAudioEnabled ? (
          <Mic className="w-6 h-6" />
        ) : (
          <MicOff className="w-6 h-6" />
        )}
      </Button>

      {/* Video toggle */}
      <Button
        size="lg"
        variant={isVideoEnabled ? "secondary" : "destructive"}
        className="rounded-full w-14 h-14"
        onClick={onToggleVideo}
      >
        {isVideoEnabled ? (
          <Video className="w-6 h-6" />
        ) : (
          <VideoOff className="w-6 h-6" />
        )}
      </Button>

      {/* Screen share toggle */}
      <Button
        size="lg"
        variant={isScreenSharing ? "default" : "secondary"}
        className={cn(
          "rounded-full w-14 h-14",
          isScreenSharing && "bg-accent text-accent-foreground hover:bg-accent/90"
        )}
        onClick={onToggleScreenShare}
      >
        <Monitor className="w-6 h-6" />
      </Button>

      {/* Leave call */}
      <Button
        size="lg"
        variant="destructive"
        className="rounded-full w-14 h-14 ml-4"
        onClick={onLeaveCall}
      >
        <PhoneOff className="w-6 h-6" />
      </Button>
    </div>
  );
};
