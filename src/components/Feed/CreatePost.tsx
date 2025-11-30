import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Image, X } from "lucide-react";
import { posts } from "@/lib/api";
import { toast } from "sonner";

interface CreatePostProps {
    onPostCreated: () => void;
}

export const CreatePost = ({ onPostCreated }: CreatePostProps) => {
    const [content, setContent] = useState("");
    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const removeImage = () => {
        setImage(null);
        setImagePreview(null);
    };

    const handleSubmit = async () => {
        if (!content.trim() && !image) return;

        setIsLoading(true);
        try {
            const formData = new FormData();
            formData.append("content", content);
            if (image) {
                formData.append("image", image);
            }

            await posts.create(formData);
            toast.success("Post created successfully!");
            setContent("");
            removeImage();
            onPostCreated();
        } catch (error) {
            toast.error("Failed to create post");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="p-4 mb-6">
            <div className="space-y-4">
                <Textarea
                    placeholder="What's on your mind?"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="min-h-[100px] resize-none border-none focus-visible:ring-0 p-0 text-base"
                />

                {imagePreview && (
                    <div className="relative">
                        <img
                            src={imagePreview}
                            alt="Preview"
                            className="rounded-lg max-h-[300px] object-cover w-full"
                        />
                        <Button
                            variant="secondary"
                            size="icon"
                            className="absolute top-2 right-2 h-8 w-8 rounded-full"
                            onClick={removeImage}
                        >
                            <X className="w-4 h-4" />
                        </Button>
                    </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t">
                    <div className="flex gap-2">
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            id="image-upload"
                            onChange={handleImageSelect}
                        />
                        <label
                            htmlFor="image-upload"
                            className="cursor-pointer inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-9 w-9"
                        >
                            <Image className="w-5 h-5 text-muted-foreground" />
                        </label>
                    </div>
                    <Button onClick={handleSubmit} disabled={isLoading || (!content.trim() && !image)}>
                        {isLoading ? "Posting..." : "Post"}
                    </Button>
                </div>
            </div>
        </Card>
    );
};
