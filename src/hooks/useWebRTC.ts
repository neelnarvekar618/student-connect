import { useState, useEffect, useRef, useCallback } from "react";
import { User } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";

interface Participant {
  user: User;
  stream: MediaStream | null;
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isScreenSharing?: boolean;
}

export const useWebRTC = (roomId: string) => {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);

  const peerConnections = useRef<Map<string, RTCPeerConnection>>(new Map());
  const { toast } = useToast();

  // Initialize local media stream
  const startCall = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user",
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      setLocalStream(stream);
      setIsCallActive(true);

      toast({
        title: "Call started",
        description: "Your camera and microphone are now active",
      });

      // TODO: Send signal to join room through Socket.io
      // This is where you'd connect to your Node.js backend signaling server
      // Example:
      // socket.emit('join-room', { roomId, userId: currentUser.id });
      
    } catch (error) {
      console.error("Error accessing media devices:", error);
      toast({
        title: "Error",
        description: "Could not access camera or microphone",
        variant: "destructive",
      });
    }
  }, [roomId, toast]);

  // Toggle audio
  const toggleAudio = useCallback(() => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);

        // TODO: Send audio status to other participants
        // socket.emit('toggle-audio', { roomId, enabled: audioTrack.enabled });
      }
    }
  }, [localStream, roomId]);

  // Toggle video
  const toggleVideo = useCallback(() => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);

        // TODO: Send video status to other participants
        // socket.emit('toggle-video', { roomId, enabled: videoTrack.enabled });
      }
    }
  }, [localStream, roomId]);

  // Toggle screen sharing
  const toggleScreenShare = useCallback(async () => {
    try {
      if (!isScreenSharing) {
        // Start screen sharing
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: false,
        });

        setScreenStream(stream);
        setIsScreenSharing(true);

        // Stop screen sharing when user clicks browser's stop button
        stream.getVideoTracks()[0].onended = () => {
          setScreenStream(null);
          setIsScreenSharing(false);
        };

        toast({
          title: "Screen sharing started",
          description: "Your screen is now visible to others",
        });

        // TODO: Replace video track in peer connections with screen track
        // peerConnections.forEach((pc) => {
        //   const sender = pc.getSenders().find(s => s.track?.kind === 'video');
        //   if (sender) {
        //     sender.replaceTrack(stream.getVideoTracks()[0]);
        //   }
        // });

      } else {
        // Stop screen sharing
        if (screenStream) {
          screenStream.getTracks().forEach((track) => track.stop());
          setScreenStream(null);
          setIsScreenSharing(false);

          toast({
            title: "Screen sharing stopped",
          });

          // TODO: Replace screen track back to camera track
          // const videoTrack = localStream?.getVideoTracks()[0];
          // if (videoTrack) {
          //   peerConnections.forEach((pc) => {
          //     const sender = pc.getSenders().find(s => s.track?.kind === 'video');
          //     if (sender) {
          //       sender.replaceTrack(videoTrack);
          //     }
          //   });
          // }
        }
      }
    } catch (error) {
      console.error("Error toggling screen share:", error);
      toast({
        title: "Screen sharing failed",
        description: "Could not start screen sharing",
        variant: "destructive",
      });
    }
  }, [isScreenSharing, screenStream, localStream, toast]);

  // Leave call
  const leaveCall = useCallback(() => {
    // Stop all tracks
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
      setLocalStream(null);
    }

    if (screenStream) {
      screenStream.getTracks().forEach((track) => track.stop());
      setScreenStream(null);
    }

    // Close all peer connections
    peerConnections.current.forEach((pc) => pc.close());
    peerConnections.current.clear();

    setParticipants([]);
    setIsCallActive(false);
    setIsAudioEnabled(true);
    setIsVideoEnabled(true);
    setIsScreenSharing(false);

    toast({
      title: "Call ended",
      description: "You have left the call",
    });

    // TODO: Signal to server that user is leaving
    // socket.emit('leave-room', { roomId });
  }, [localStream, screenStream, roomId, toast]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
      if (screenStream) {
        screenStream.getTracks().forEach((track) => track.stop());
      }
      peerConnections.current.forEach((pc) => pc.close());
    };
  }, [localStream, screenStream]);

  // TODO: WebRTC Signaling Logic
  // This is where you'd implement the WebRTC peer connection setup
  // You need a Socket.io signaling server to exchange SDP offers/answers and ICE candidates
  // 
  // Example signaling flow:
  // 1. User joins room
  // 2. Create RTCPeerConnection for each participant
  // 3. Add local stream tracks to peer connection
  // 4. Create offer/answer and exchange via Socket.io
  // 5. Exchange ICE candidates
  // 6. Receive remote streams and add to participants
  //
  // Socket.io events you'll need:
  // - 'user-joined': When a new user joins the room
  // - 'user-left': When a user leaves the room
  // - 'offer': Receive WebRTC offer from peer
  // - 'answer': Receive WebRTC answer from peer
  // - 'ice-candidate': Receive ICE candidate from peer

  return {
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
  };
};
