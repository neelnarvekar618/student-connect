# StudyConnect Deployment Guide

## Overview
This guide will help you deploy StudyConnect to production using:
- **Frontend**: Vercel (free tier)
- **Backend**: Railway or Render (free tier)
- **Database**: PostgreSQL (included with Railway/Render)

---

## Prerequisites
- GitHub account
- Vercel account (sign up at vercel.com)
- Railway account (sign up at railway.app) OR Render account (render.com)

---

## Part 1: Deploy Backend (Railway)

### Step 1: Prepare for PostgreSQL
The backend currently uses SQLite for development. For production, we need PostgreSQL.

1. Update `server/prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"  // Change from "sqlite"
  url      = env("DATABASE_URL")
}
```

2. Run migration:
```bash
cd server
npx prisma migrate dev --name switch_to_postgres
```

### Step 2: Deploy to Railway

1. Go to [railway.app](https://railway.app) and sign in
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Railway will auto-detect the Node.js app
5. Add environment variables in Railway dashboard:
   - `DATABASE_URL`: (Railway will provide this automatically when you add PostgreSQL)
   - `JWT_SECRET`: Generate a strong secret (e.g., use `openssl rand -base64 32`)
   - `PORT`: 3000
   - `NODE_ENV`: production

6. Add PostgreSQL database:
   - In your project, click "New" → "Database" → "Add PostgreSQL"
   - Railway will automatically set the `DATABASE_URL` environment variable

7. Configure build settings:
   - Root Directory: `server`
   - Build Command: `npm install && npx prisma generate && npm run build`
   - Start Command: `npm start`

8. Deploy! Railway will give you a URL like `https://your-app.railway.app`

### Step 3: Run Database Migrations
After deployment, run migrations:
```bash
railway run npx prisma migrate deploy
```

---

## Part 2: Deploy Frontend (Vercel)

### Step 1: Update Environment Variable
1. In Vercel dashboard, add environment variable:
   - `VITE_API_URL`: Your Railway backend URL + `/api` (e.g., `https://your-app.railway.app/api`)

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "New Project"
3. Import your GitHub repository
4. Vercel will auto-detect Vite
5. Configure:
   - Framework Preset: Vite
   - Root Directory: `./` (leave as root)
   - Build Command: `npm run build`
   - Output Directory: `dist`

6. Add environment variable:
   - `VITE_API_URL`: `https://your-backend-url.railway.app/api`

7. Click "Deploy"!

---

## Part 3: Post-Deployment

### Update CORS in Backend
Update `server/src/index.ts` to allow your Vercel domain:
```typescript
app.use(cors({
  origin: [
    'http://localhost:8080',
    'https://your-app.vercel.app'  // Add your Vercel URL
  ]
}));
```

### Test Your Deployment
1. Visit your Vercel URL
2. Create an account
3. Create a post
4. Upload an image
5. Edit your profile

---

## Alternative: Deploy Backend to Render

If you prefer Render over Railway:

1. Go to [render.com](https://render.com)
2. Click "New" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - Name: studyconnect-backend
   - Root Directory: `server`
   - Build Command: `npm install && npx prisma generate && npm run build`
   - Start Command: `npm start`

5. Add PostgreSQL database:
   - Click "New" → "PostgreSQL"
   - Copy the Internal Database URL

6. Add environment variables:
   - `DATABASE_URL`: (from PostgreSQL database)
   - `JWT_SECRET`: (generate a strong secret)
   - `NODE_ENV`: production

---

## Environment Variables Summary

### Frontend (.env.local)
```
VITE_API_URL=https://your-backend-url.railway.app/api
```

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@host:port/database
JWT_SECRET=your-super-secret-jwt-key
PORT=3000
NODE_ENV=production
```

---

## Troubleshooting

### Backend won't start
- Check that all environment variables are set
- Verify DATABASE_URL is correct
- Check Railway/Render logs

### Frontend can't connect to backend
- Verify VITE_API_URL is correct
- Check CORS settings in backend
- Check browser console for errors

### Database errors
- Run `npx prisma migrate deploy` in production
- Verify DATABASE_URL format is correct

---

## Local Development

To run locally after these changes:

### Backend
```bash
cd server
npm install
npx prisma generate
npm run dev
```

### Frontend
```bash
npm install
npm run dev
```

---

## Next Steps
- Set up custom domain in Vercel
- Configure email notifications
- Add analytics
- Set up monitoring (e.g., Sentry)
- Implement CI/CD pipeline
