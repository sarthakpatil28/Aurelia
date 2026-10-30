# AURELIA — Setup & Deployment Guide

## Prerequisites

- Node.js v18+ (v24 confirmed working)
- npm v9+
- Git
- A Supabase account (free tier works for development)
- A Vercel account (free tier works)
- A Google AI Studio account (for Gemini API key)

---

## 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/aurelia.git
cd aurelia
npm install
```

---

## 2. Supabase Setup

### 2a. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click **New Project**
3. Name it `aurelia`
4. Choose a strong database password (save it)
5. Choose a region close to your users (e.g., `ap-south-1` for India)
6. Click **Create new project** and wait ~2 minutes

### 2b. Get Your API Keys

In your Supabase dashboard:
1. Go to **Project Settings → API**
2. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` ⚠️ Keep secret!

### 2c. Run Database Migrations

In the Supabase dashboard:
1. Go to **SQL Editor**
2. Run the contents of `DATABASE_SCHEMA.md` in order:
   - Extensions
   - Tables (in dependency order)
   - Triggers
   - Seed data (categories)

Alternatively, use the Supabase CLI:
```bash
# Install Supabase CLI
npm install -g supabase

# Link to your project
supabase link --project-ref YOUR_PROJECT_REF

# Run migrations
supabase db push
```

### 2d. Configure Authentication

In Supabase dashboard:
1. Go to **Authentication → Providers**
2. Ensure **Email** is enabled
3. Set **Site URL** to `http://localhost:3000` for development
4. Add your production URL when deploying

---

## 3. Environment Variables

### Development (`.env.local`)

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

GEMINI_API_KEY=your_gemini_api_key_here

NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Aurelia
```

> ⚠️ **Never commit `.env.local`** — it's in `.gitignore`

### Getting a Gemini API Key

1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Sign in with your Google account
3. Click **Get API Key**
4. Create a new key
5. Copy it to `GEMINI_API_KEY`

---

## 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 5. Deployment to Vercel

### 5a. Push to GitHub

```bash
git init  # if not already
git add .
git commit -m "Initial Aurelia setup"
git remote add origin https://github.com/YOUR_USERNAME/aurelia.git
git push -u origin main
```

### 5b. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click **Add New → Project**
3. Import your GitHub repository
4. Add environment variables (same as `.env.local` but with production values):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `GEMINI_API_KEY`
   - `NEXT_PUBLIC_APP_URL` → your Vercel URL
5. Click **Deploy**

### 5c. Update Supabase Auth Settings

After deployment, add your Vercel URL to Supabase:
1. Go to **Authentication → URL Configuration**
2. Set **Site URL** to `https://your-app.vercel.app`
3. Add redirect URLs as needed

---

## 6. Production Checklist

- [ ] All environment variables set in Vercel
- [ ] Supabase URL Configuration updated with production URL
- [ ] RLS enabled on all tables (verify in Supabase dashboard)
- [ ] Email confirmation flow tested
- [ ] Password reset flow tested
- [ ] Build succeeds (`npm run build`)
- [ ] No TypeScript errors
- [ ] No console errors in production

---

## 7. Database Backup

In Supabase dashboard:
- Go to **Project Settings → Database**
- Enable **Point-in-Time Recovery** (paid plan)
- Or use **pg_dump** for manual backups:

```bash
pg_dump postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres > backup.sql
```
