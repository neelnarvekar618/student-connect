import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import multer from "multer";
import path from "path";
import { connectDB } from "./config/database";
import User from "./models/User";
import Post from "./models/Post";
import Chat from "./models/Chat";
import Message from "./models/Message";
import Room from "./models/Room";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "http://localhost:8080",
        methods: ["GET", "POST"]
    }
});

const PORT = 3000;
const SECRET_KEY = process.env.JWT_SECRET || "supersecretkey";

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Multer Setup
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});
const upload = multer({ storage });

// Auth Middleware
const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, SECRET_KEY, (err: any, user: any) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// --- Auth Routes ---

// Register
app.post("/api/auth/register", async (req, res) => {
    const { username, password, name } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            username,
            password: hashedPassword,
            name
        });

        const token = jwt.sign({ id: user._id, username: user.username }, SECRET_KEY);
        res.json({
            token,
            user: {
                id: user._id,
                username: user.username,
                name: user.name
            }
        });
    } catch (error: any) {
        if (error.code === 11000) {
            res.status(400).json({ error: "Username already exists" });
        } else {
            res.status(500).json({ error: "Registration failed" });
        }
    }
});

// Login
app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ username });
        if (!user) return res.status(400).json({ error: "User not found" });

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(400).json({ error: "Invalid password" });

        const token = jwt.sign({ id: user._id, username: user.username }, SECRET_KEY);
        res.json({
            token,
            user: {
                id: user._id,
                username: user.username,
                name: user.name
            }
        });
    } catch (error) {
        res.status(500).json({ error: "Login failed" });
    }
});

// Get Current User
app.get("/api/users/me", authenticateToken, async (req: any, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch user" });
    }
});

// Update Profile
app.put("/api/users/me", authenticateToken, async (req: any, res) => {
    const { name, bio, college, major } = req.body;
    try {
        const user = await User.findByIdAndUpdate(
            req.user.id,
            { name, bio, college, major },
            { new: true }
        ).select("-password");
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: "Failed to update profile" });
    }
});

// Get All Users (for search)
app.get("/api/users", authenticateToken, async (req: any, res) => {
    try {
        const users = await User.find({ _id: { $ne: req.user.id } })
            .select("username name avatar bio college major");
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch users" });
    }
});

// --- Post Routes ---

// Create Post
app.post("/api/posts", authenticateToken, upload.single("image"), async (req: any, res) => {
    const { content } = req.body;
    const imageUrl = req.file ? `http://localhost:${PORT}/uploads/${req.file.filename}` : undefined;

    try {
        const post = await Post.create({
            content,
            imageUrl,
            userId: req.user.id
        });

        const populatedPost = await Post.findById(post._id).populate("userId", "username name avatar");
        res.json(populatedPost);
    } catch (error) {
        res.status(500).json({ error: "Failed to create post" });
    }
});

// Get All Posts
app.get("/api/posts", async (req, res) => {
    try {
        const posts = await Post.find()
            .populate("userId", "username name avatar")
            .sort({ createdAt: -1 });

        // Transform to match frontend expectations
        const transformedPosts = posts.map(post => ({
            id: post._id,
            content: post.content,
            imageUrl: post.imageUrl,
            likes: post.likes,
            comments: post.comments,
            createdAt: post.createdAt,
            user: {
                id: (post.userId as any)._id,
                username: (post.userId as any).username,
                name: (post.userId as any).name,
                avatar: (post.userId as any).avatar
            }
        }));

        res.json(transformedPosts);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch posts" });
    }
});

// --- Chat Routes ---

// Get User's Chats
app.get("/api/chats", authenticateToken, async (req: any, res) => {
    try {
        const chats = await Chat.find({ participants: req.user.id })
            .populate("participants", "username name avatar")
            .sort({ updatedAt: -1 });

        const chatsWithMessages = await Promise.all(
            chats.map(async (chat) => {
                const lastMessage = await Message.findOne({ chatId: chat._id })
                    .sort({ createdAt: -1 })
                    .populate("senderId", "name");

                return {
                    id: chat._id,
                    participants: chat.participants.map((p: any) => ({
                        userId: p._id,
                        user: {
                            id: p._id,
                            username: p.username,
                            name: p.name,
                            avatar: p.avatar
                        }
                    })),
                    messages: lastMessage ? [{
                        id: lastMessage._id,
                        content: lastMessage.content,
                        createdAt: lastMessage.createdAt
                    }] : [],
                    createdAt: chat.createdAt,
                    updatedAt: chat.updatedAt
                };
            })
        );

        res.json(chatsWithMessages);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch chats" });
    }
});

// Create or Get Chat
app.post("/api/chats", authenticateToken, async (req: any, res) => {
    const { userId } = req.body;

    try {
        // Check if chat already exists
        const existingChat = await Chat.findOne({
            participants: { $all: [req.user.id, userId] }
        }).populate("participants", "username name avatar");

        if (existingChat) {
            return res.json({
                id: existingChat._id,
                participants: existingChat.participants.map((p: any) => ({
                    userId: p._id,
                    user: {
                        id: p._id,
                        username: p.username,
                        name: p.name,
                        avatar: p.avatar
                    }
                }))
            });
        }

        // Create new chat
        const chat = await Chat.create({
            participants: [req.user.id, userId]
        });

        const populatedChat = await Chat.findById(chat._id)
            .populate("participants", "username name avatar");

        res.json({
            id: populatedChat!._id,
            participants: populatedChat!.participants.map((p: any) => ({
                userId: p._id,
                user: {
                    id: p._id,
                    username: p.username,
                    name: p.name,
                    avatar: p.avatar
                }
            }))
        });
    } catch (error) {
        res.status(500).json({ error: "Failed to create chat" });
    }
});

// Get Chat Messages
app.get("/api/chats/:chatId/messages", authenticateToken, async (req: any, res) => {
    const { chatId } = req.params;

    try {
        const messages = await Message.find({ chatId })
            .populate("senderId", "username name avatar")
            .sort({ createdAt: 1 });

        const transformedMessages = messages.map(msg => ({
            id: msg._id,
            content: msg.content,
            chatId: msg.chatId,
            senderId: msg.senderId,
            sender: {
                id: (msg.senderId as any)._id,
                username: (msg.senderId as any).username,
                name: (msg.senderId as any).name,
                avatar: (msg.senderId as any).avatar
            },
            createdAt: msg.createdAt
        }));

        res.json(transformedMessages);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch messages" });
    }
});

// Send Message
app.post("/api/chats/:chatId/messages", authenticateToken, async (req: any, res) => {
    const { chatId } = req.params;
    const { content } = req.body;

    try {
        const message = await Message.create({
            content,
            chatId,
            senderId: req.user.id
        });

        // Update chat's updatedAt
        await Chat.findByIdAndUpdate(chatId, { updatedAt: new Date() });

        const populatedMessage = await Message.findById(message._id)
            .populate("senderId", "username name avatar");

        const transformedMessage = {
            id: populatedMessage!._id,
            content: populatedMessage!.content,
            chatId: populatedMessage!.chatId,
            senderId: populatedMessage!.senderId,
            sender: {
                id: (populatedMessage!.senderId as any)._id,
                username: (populatedMessage!.senderId as any).username,
                name: (populatedMessage!.senderId as any).name,
                avatar: (populatedMessage!.senderId as any).avatar
            },
            createdAt: populatedMessage!.createdAt
        };

        // Emit to socket
        io.to(chatId).emit("new_message", transformedMessage);

        res.json(transformedMessage);
    } catch (error) {
        res.status(500).json({ error: "Failed to send message" });
    }
});

// --- Room Routes ---

// Get All Rooms
app.get("/api/rooms", authenticateToken, async (req: any, res) => {
    try {
        const rooms = await Room.find()
            .populate("creatorId", "username name avatar")
            .populate("members", "username name avatar")
            .sort({ createdAt: -1 });

        const transformedRooms = rooms.map(room => ({
            id: room._id,
            name: room.name,
            description: room.description,
            isPrivate: room.isPrivate,
            creator: {
                id: (room.creatorId as any)._id,
                username: (room.creatorId as any).username,
                name: (room.creatorId as any).name,
                avatar: (room.creatorId as any).avatar
            },
            members: room.members.map((m: any) => ({
                id: m._id,
                userId: m._id,
                user: {
                    id: m._id,
                    username: m.username,
                    name: m.name,
                    avatar: m.avatar
                }
            })),
            createdAt: room.createdAt,
            updatedAt: room.updatedAt
        }));

        res.json(transformedRooms);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch rooms" });
    }
});

// Create Room
app.post("/api/rooms", authenticateToken, async (req: any, res) => {
    const { name, description, isPrivate } = req.body;

    try {
        const room = await Room.create({
            name,
            description,
            isPrivate: isPrivate || false,
            creatorId: req.user.id,
            members: [req.user.id]
        });

        const populatedRoom = await Room.findById(room._id)
            .populate("creatorId", "username name avatar")
            .populate("members", "username name avatar");

        const transformedRoom = {
            id: populatedRoom!._id,
            name: populatedRoom!.name,
            description: populatedRoom!.description,
            isPrivate: populatedRoom!.isPrivate,
            creator: {
                id: (populatedRoom!.creatorId as any)._id,
                username: (populatedRoom!.creatorId as any).username,
                name: (populatedRoom!.creatorId as any).name,
                avatar: (populatedRoom!.creatorId as any).avatar
            },
            members: populatedRoom!.members.map((m: any) => ({
                id: m._id,
                userId: m._id,
                user: {
                    id: m._id,
                    username: m.username,
                    name: m.name,
                    avatar: m.avatar
                }
            })),
            createdAt: populatedRoom!.createdAt,
            updatedAt: populatedRoom!.updatedAt
        };

        res.json(transformedRoom);
    } catch (error) {
        res.status(500).json({ error: "Failed to create room" });
    }
});

// Join Room
app.post("/api/rooms/:roomId/join", authenticateToken, async (req: any, res) => {
    const { roomId } = req.params;

    try {
        const room = await Room.findById(roomId);
        if (!room) return res.status(404).json({ error: "Room not found" });

        if (room.members.includes(req.user.id)) {
            return res.status(400).json({ error: "Already a member" });
        }

        room.members.push(req.user.id);
        await room.save();

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: "Failed to join room" });
    }
});

// Leave Room
app.post("/api/rooms/:roomId/leave", authenticateToken, async (req: any, res) => {
    const { roomId } = req.params;

    try {
        const room = await Room.findById(roomId);
        if (!room) return res.status(404).json({ error: "Room not found" });

        room.members = room.members.filter(m => m.toString() !== req.user.id);
        await room.save();

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: "Failed to leave room" });
    }
});

// Get Room Members
app.get("/api/rooms/:roomId/members", authenticateToken, async (req: any, res) => {
    const { roomId } = req.params;

    try {
        const room = await Room.findById(roomId).populate("members", "username name avatar");
        if (!room) return res.status(404).json({ error: "Room not found" });

        const transformedMembers = room.members.map((m: any) => ({
            id: m._id,
            userId: m._id,
            user: {
                id: m._id,
                username: m.username,
                name: m.name,
                avatar: m.avatar
            }
        }));

        res.json(transformedMembers);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch members" });
    }
});

// --- Socket.io ---

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("join_chat", (chatId: string) => {
        socket.join(chatId);
        console.log(`User ${socket.id} joined chat ${chatId}`);
    });

    socket.on("leave_chat", (chatId: string) => {
        socket.leave(chatId);
        console.log(`User ${socket.id} left chat ${chatId}`);
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

httpServer.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`⚡ Socket.io server ready`);
});
