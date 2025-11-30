import { MainLayout } from "@/components/Layout/MainLayout";
import { Input } from "@/components/ui/input";
import { Search as SearchIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function Search() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Search</h2>
          <p className="text-muted-foreground">Find students and study groups</p>
        </div>

        {/* Search Input */}
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input
            placeholder="Search for students, topics, or study groups..."
            className="pl-10"
          />
        </div>

        {/* Placeholder */}
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">Search functionality coming soon!</p>
          <p className="text-sm text-muted-foreground mt-2">
            This feature will be connected to the backend in a future update.
          </p>
        </Card>
      </div>
    </MainLayout>
  );
}
