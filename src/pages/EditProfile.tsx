import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { MainLayout } from "@/components/Layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { auth, user as userApi } from "@/lib/api";
import { useEffect, useState } from "react";

const profileFormSchema = z.object({
    name: z.string().min(2, {
        message: "Name must be at least 2 characters.",
    }),
    username: z.string().min(2, {
        message: "Username must be at least 2 characters.",
    }),
    bio: z.string().max(160).min(4),
    college: z.string().min(2, {
        message: "College name must be at least 2 characters.",
    }),
    major: z.string().min(2, {
        message: "Major must be at least 2 characters.",
    }),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export default function EditProfile() {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(true);

    const form = useForm<ProfileFormValues>({
        resolver: zodResolver(profileFormSchema),
        mode: "onChange",
    });

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const response = await auth.me();
                const userData = response.data;
                form.reset({
                    name: userData.name || "",
                    username: userData.username || "",
                    bio: userData.bio || "",
                    college: userData.college || "",
                    major: userData.major || "",
                });
            } catch (error) {
                console.error("Failed to fetch user data:", error);
                toast.error("Failed to load profile data");
            } finally {
                setIsLoading(false);
            }
        };

        fetchUserData();
    }, [form]);

    async function onSubmit(data: ProfileFormValues) {
        try {
            await userApi.updateProfile({
                name: data.name,
                bio: data.bio,
                college: data.college,
                major: data.major,
            });

            // Update localStorage
            const userStr = localStorage.getItem("user");
            if (userStr) {
                const user = JSON.parse(userStr);
                user.name = data.name;
                user.bio = data.bio;
                user.college = data.college;
                user.major = data.major;
                localStorage.setItem("user", JSON.stringify(user));
            }

            toast.success("Profile updated successfully!");
            setTimeout(() => {
                navigate("/profile");
            }, 1000);
        } catch (error) {
            console.error("Failed to update profile:", error);
            toast.error("Failed to update profile");
        }
    }

    return (
        <MainLayout>
            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => navigate("/profile")}>
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                    <h1 className="text-3xl font-bold">Edit Profile</h1>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Profile Information</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Name</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Your name" {...field} />
                                            </FormControl>
                                            <FormDescription>
                                                This is your public display name.
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="username"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Username</FormLabel>
                                            <FormControl>
                                                <Input placeholder="username" {...field} />
                                            </FormControl>
                                            <FormDescription>
                                                This is your unique username.
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="bio"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Bio</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Tell us a little bit about yourself"
                                                    className="resize-none"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormDescription>
                                                You can <span>@mention</span> other users and organizations.
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormField
                                        control={form.control}
                                        name="college"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>College</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="University name" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="major"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Major</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Your major" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <div className="flex justify-end gap-4">
                                    <Button type="button" variant="outline" onClick={() => navigate("/profile")}>
                                        Cancel
                                    </Button>
                                    <Button type="submit">Update profile</Button>
                                </div>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </MainLayout>
    );
}
