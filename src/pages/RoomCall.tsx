import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Video } from "lucide-react";

export default function RoomCall() {
  const { roomId } = useParams();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/study-rooms")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold">Study Room Call</h1>
        </div>

        {/* Placeholder */}
        <Card className="p-12 text-center">
          <Video className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">Video Call Coming Soon!</h3>
          <p className="text-muted-foreground mb-4">
            WebRTC video calling functionality will be added in a future update.
          </p>
          <p className="text-sm text-muted-foreground">
            Room ID: {roomId}
          </p>
        </Card>
      </div>
    </div>
  );
}
