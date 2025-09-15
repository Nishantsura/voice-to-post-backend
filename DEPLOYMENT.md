# 🚀 Production Deployment Guide

## Step 1: Set up Supabase Database

### 1.1 Create Supabase Project
1. Go to [Supabase](https://supabase.com) and sign up/login
2. Click "New Project"
3. Choose your organization
4. Enter project name: `voice-to-post`
5. Enter database password (save this!)
6. Choose region closest to you
7. Click "Create new project"

### 1.2 Set up Database Schema
1. Go to your Supabase project dashboard
2. Click on "SQL Editor" in the left sidebar
3. Copy and paste the contents of `supabase-schema.sql`
4. Click "Run" to execute the schema

### 1.3 Get API Credentials
1. Go to Settings → API
2. Copy your Project URL (looks like: `https://xxxxx.supabase.co`)
3. Copy your anon public key (starts with `eyJ...`)

## Step 2: Deploy Backend to Railway

### 2.1 Prepare Backend for Deployment
```bash
cd backend
# Make sure all dependencies are installed
npm install
```

### 2.2 Create GitHub Repository
1. Go to [GitHub](https://github.com) and create a new repository
2. Name it: `voice-to-post-backend`
3. Make it public or private (your choice)

### 2.3 Push Backend Code to GitHub
```bash
cd backend
git init
git add .
git commit -m "Initial backend commit"
git branch -M main
git remote add origin https://github.com/yourusername/voice-to-post-backend.git
git push -u origin main
```

### 2.4 Deploy to Railway
1. Go to [Railway](https://railway.app) and sign up/login
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Authorize Railway to access your GitHub
5. Select your `voice-to-post-backend` repository
6. Railway will automatically detect it's a Node.js project

### 2.5 Configure Railway Environment Variables
In your Railway project dashboard:
1. Go to "Variables" tab
2. Add these environment variables:
   - `NODE_ENV` = `production`
   - `SUPABASE_URL` = `your_supabase_url_from_step_1`
   - `SUPABASE_ANON_KEY` = `your_supabase_anon_key_from_step_1`
   - `FRONTEND_URL` = `https://your-vercel-app.vercel.app` (we'll update this after frontend deployment)

3. Click "Deploy" - Railway will build and deploy your backend

### 2.6 Get Backend URL
After deployment, Railway will give you a URL like: `https://voice-to-post-backend-production.up.railway.app`

## Step 3: Deploy Frontend to Vercel

### 3.1 Prepare Frontend for Deployment
```bash
cd .. # Go back to root directory
# Make sure all dependencies are installed
npm install
```

### 3.2 Create GitHub Repository for Frontend
1. Go to [GitHub](https://github.com) and create a new repository
2. Name it: `voice-to-post-frontend`
3. Make it public or private (your choice)

### 3.3 Push Frontend Code to GitHub
```bash
git init
git add .
git commit -m "Initial frontend commit"
git branch -M main
git remote add origin https://github.com/yourusername/voice-to-post-frontend.git
git push -u origin main
```

### 3.4 Deploy to Vercel
1. Go to [Vercel](https://vercel.com) and sign up/login
2. Click "New Project"
3. Import your `voice-to-post-frontend` repository
4. Vercel will automatically detect it's a Vite React project
5. Click "Deploy"

### 3.5 Configure Frontend Environment Variables
In your Vercel project dashboard:
1. Go to "Settings" → "Environment Variables"
2. Add this environment variable:
   - `VITE_API_URL` = `your_railway_backend_url_from_step_2`

3. Redeploy your frontend to apply the environment variable

## Step 4: Update Backend CORS

### 4.1 Update Railway Environment Variables
1. Go back to your Railway project
2. Update the `FRONTEND_URL` variable to your Vercel URL
3. Railway will automatically redeploy

## Step 5: Test Production Deployment

### 5.1 Test Backend
```bash
curl https://your-railway-backend-url.railway.app/health
```

### 5.2 Test Frontend
1. Open your Vercel URL in a browser
2. Try recording a voice message
3. Check if it processes correctly

## Step 6: Set up Custom Domain (Optional)

### 6.1 Backend Domain
1. In Railway, go to "Settings" → "Domains"
2. Add your custom domain (e.g., `api.voice-to-post.com`)
3. Update DNS records as instructed

### 6.2 Frontend Domain
1. In Vercel, go to "Settings" → "Domains"
2. Add your custom domain (e.g., `voice-to-post.com`)
3. Update DNS records as instructed

## Environment Variables Summary

### Backend (Railway)
- `NODE_ENV` = `production`
- `SUPABASE_URL` = `https://xxxxx.supabase.co`
- `SUPABASE_ANON_KEY` = `eyJ...`
- `FRONTEND_URL` = `https://your-vercel-app.vercel.app`

### Frontend (Vercel)
- `VITE_API_URL` = `https://your-railway-backend.railway.app`

## Troubleshooting

### Common Issues:
1. **CORS errors**: Make sure `FRONTEND_URL` is set correctly in Railway
2. **Database connection**: Verify Supabase credentials are correct
3. **Build failures**: Check that all dependencies are in package.json
4. **Environment variables**: Make sure they're set in the correct platform

### Support:
- Railway: [Railway Docs](https://docs.railway.app)
- Vercel: [Vercel Docs](https://vercel.com/docs)
- Supabase: [Supabase Docs](https://supabase.com/docs)
