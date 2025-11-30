# StudyConnect - Clean Folder Structure

## 📁 Project Root
```
study-connect-main/
├── 📂 public/                    # Static assets
│   ├── logo.jpg                  # App logo
│   └── vite.svg                  # Vite icon
│
├── 📂 src/                       # Frontend source code
│   ├── 📂 components/            # React components
│   │   ├── 📂 Feed/              # Feed-related components
│   │   │   ├── CreatePost.tsx    # Post creation component
│   │   │   ├── PostCard.tsx      # Individual post display
│   │   │   └── StoryCarousel.tsx # Stories carousel
│   │   ├── 📂 Layout/            # Layout components
│   │   │   ├── MainLayout.tsx    # Main app layout
│   │   │   └── Sidebar.tsx       # Navigation sidebar
│   │   └── 📂 ui/                # Shadcn UI components
│   │       ├── avatar.tsx
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── dialog.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── switch.tsx
│   │       └── textarea.tsx
│   │
│   ├── 📂 lib/                   # Utilities and helpers
│   │   ├── api.ts                # API client (Axios)
│   │   ├── socket.ts             # Socket.io client
│   │   └── utils.ts              # Helper functions
│   │
│   ├── 📂 pages/                 # Page components
│   │   ├── Chat.tsx              # Messaging page
│   │   ├── EditProfile.tsx       # Profile editing
│   │   ├── Feed.tsx              # Main feed
│   │   ├── Login.tsx             # Login/Register
│   │   ├── Profile.tsx           # User profile
│   │   ├── RoomCall.tsx          # Video call (placeholder)
│   │   ├── Search.tsx            # Search (placeholder)
│   │   └── StudyRooms.tsx        # Study rooms
│   │
│   ├── App.tsx                   # Main app component
│   ├── index.css                 # Global styles
│   └── main.tsx                  # App entry point
│
├── 📂 server/                    # Backend server
│   ├── 📂 src/                   # Server source code
│   │   ├── 📂 config/            # Configuration
│   │   │   └── database.ts       # MongoDB connection
│   │   ├── 📂 models/            # Mongoose models
│   │   │   ├── User.ts           # User model
│   │   │   ├── Post.ts           # Post model
│   │   │   ├── Chat.ts           # Chat model
│   │   │   ├── Message.ts        # Message model
│   │   │   └── Room.ts           # Room model
│   │   └── index.ts              # Server entry point
│   │
│   ├── 📂 uploads/               # Uploaded images
│   ├── .env                      # Environment variables (MongoDB URI)
│   ├── .env.example              # Example environment file
│   ├── package.json              # Server dependencies
│   ├── tsconfig.json             # TypeScript config
│   └── Procfile                  # Deployment config
│
├── .env.local                    # Frontend environment variables
├── .env.example                  # Example frontend env file
├── .gitignore                    # Git ignore rules
├── DEPLOYMENT.md                 # Deployment guide
├── README.md                     # Project documentation
├── package.json                  # Frontend dependencies
├── tsconfig.json                 # TypeScript config
├── vite.config.ts                # Vite configuration
├── tailwind.config.ts            # Tailwind CSS config
├── components.json               # Shadcn UI config
└── vercel.json                   # Vercel deployment config
```

---

## 🗂️ Key Directories Explained

### Frontend (`/src`)
- **components/** - Reusable React components
- **pages/** - Full page components (routes)
- **lib/** - Utilities, API client, Socket.io

### Backend (`/server`)
- **src/config/** - Database and app configuration
- **src/models/** - MongoDB/Mongoose data models
- **src/index.ts** - Express server with all API routes
- **uploads/** - User-uploaded images

---

## 📄 Important Files

### Configuration Files
- **`.env`** (server) - MongoDB Atlas connection string
- **`.env.local`** (frontend) - API URL configuration
- **`package.json`** - Dependencies and scripts
- **`tsconfig.json`** - TypeScript settings

### Documentation
- **`README.md`** - Project overview
- **`DEPLOYMENT.md`** - Deployment instructions

### Deployment
- **`vercel.json`** - Frontend deployment (Vercel)
- **`Procfile`** - Backend deployment (Railway/Render)

---

## 🚀 Running the App

### Frontend
```bash
npm run dev
# Runs on http://localhost:8080
```

### Backend
```bash
cd server
npm run dev
# Runs on http://localhost:3000
```

---

## 🗑️ Removed Files

The following unnecessary files have been removed:
- ❌ `server/prisma/` - Old Prisma schema (migrated to MongoDB)
- ❌ `server/dev.db` - Old SQLite database
- ❌ `server/prisma.config.ts` - Prisma config
- ❌ `bun.lockb` - Bun lock file (using npm)

---

## 📦 Dependencies

### Frontend
- React + TypeScript
- Vite (build tool)
- Tailwind CSS + Shadcn UI
- React Router DOM
- Axios (API client)
- Socket.io Client
- React Hook Form + Zod

### Backend
- Express + TypeScript
- Mongoose (MongoDB ORM)
- Socket.io (real-time)
- JWT (authentication)
- Bcrypt (password hashing)
- Multer (file uploads)

---

## 🎯 Clean & Organized!

Your project structure is now:
✅ Clean and organized
✅ No unnecessary files
✅ Clear separation of concerns
✅ Ready for production deployment
