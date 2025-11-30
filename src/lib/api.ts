import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const api = axios.create({
    baseURL: API_URL,
});

// Add a request interceptor to include the token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const auth = {
    register: (data: any) => api.post("/auth/register", data),
    login: (data: any) => api.post("/auth/login", data),
    me: () => api.get("/users/me"),
};

export const posts = {
    getAll: () => api.get("/posts"),
    create: (formData: FormData) =>
        api.post("/posts", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        }),
};

export const user = {
    updateProfile: (data: any) => api.put("/users/me", data),
    getAll: () => api.get("/users"),
};

export const chats = {
    getAll: () => api.get("/chats"),
    create: (userId: string) => api.post("/chats", { userId }),
    getMessages: (chatId: string) => api.get(`/chats/${chatId}/messages`),
    sendMessage: (chatId: string, content: string) =>
        api.post(`/chats/${chatId}/messages`, { content }),
};

export const rooms = {
    getAll: () => api.get("/rooms"),
    create: (data: { name: string; description?: string; isPrivate?: boolean }) =>
        api.post("/rooms", data),
    join: (roomId: string) => api.post(`/rooms/${roomId}/join`),
    leave: (roomId: string) => api.post(`/rooms/${roomId}/leave`),
    getMembers: (roomId: string) => api.get(`/rooms/${roomId}/members`),
};

export default api;
