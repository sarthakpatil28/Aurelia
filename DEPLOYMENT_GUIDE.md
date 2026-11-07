# AURELIA — Public Deployment Guide

This guide walks through deploying AURELIA to Vercel with hosted Supabase PostgreSQL and Google Gemini AI.

---

## 1. Prerequisites

1. **GitHub Account**: [github.com](https://github.com)
2. **Vercel Account**: [vercel.com](https://vercel.com)
3. **Supabase Account**: [supabase.com](https://supabase.com)
4. **Google AI Studio Account**: [aistudio.google.com](https://aistudio.google.com) (for Gemini AI)

---

## 2. Supabase Setup & Database Migration

1. Log in to [supabase.com](https://supabase.com) and click **New Project**.
2. Name the project `aurelia-finance`, set a strong database password, and choose **ap-south-1 (Mumbai)** or your preferred region.
3. Once initialized, navigate to the **SQL Editor** in the left sidebar.
4. Copy the entire contents of `supabase_schema.sql` located at the root of this repository.
5. Paste it into the SQL Editor and click **Run**.
   - This creates all 12 tables (`profiles`, `accounts`, `transactions`, `budgets`, `savings_goals`, `investments`, `sips`, `liabilities`, `recurring_payments`, `notifications`, etc.).
   - Applies automated triggers for `updated_at`.
   - Enables Row Level Security (RLS) on every table using `auth.uid() = user_id`.
   - Seeds initial Indian categories (Groceries, Dining, Fuel, Housing, Salary, Freelance).
6. Go to **Project Settings → API** and note:
   - **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`)
   - **anon / public key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - **service_role key** (`SUPABASE_SERVICE_ROLE_KEY`)

---

## 3. Google Gemini API Key

1. Go to [aistudio.google.com](https://aistudio.google.com).
2. Click **Get API key** → **Create API key**.
3. Copy the generated key (`GEMINI_API_KEY`).

---

## 4. Local Testing & Verification

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Populate the keys with your credentials.
3. Test production build locally:
   ```bash
   npm run build
   ```
4. Verify all routes compile and prerender cleanly.

---

## 5. Deploying to Vercel

### Step A: Push to GitHub
```bash
git init
git add .
git commit -m "feat: complete commercial Aurelia fintech platform"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/aurelia.git
git push -u origin main
```

### Step B: Import into Vercel
1. Go to [vercel.com/new](https://vercel.com/new).
2. Choose your `aurelia` GitHub repository.
3. Framework Preset: **Next.js**.
4. In the **Environment Variables** section, configure:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://your-project.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `your-anon-key`
   - `SUPABASE_SERVICE_ROLE_KEY` = `your-service-role-key`
   - `GEMINI_API_KEY` = `your-gemini-key`
   - `NEXT_PUBLIC_APP_URL` = `https://your-project.vercel.app`
5. Click **Deploy**.

---

## 6. Post-Deployment Verification Checklist

- [ ] Visit your production Vercel URL.
- [ ] Verify light/dark liquid glass theme switching.
- [ ] Test adding a transaction and check balance recalculation.
- [ ] Test the Bank Statement CSV Parser with sample data.
- [ ] Test the SIP Step-Up calculator and loan amortization simulator.
- [ ] Query the AI Assistant ("How can I save tax under Section 80C?").
- [ ] Verify that Supabase Authentication or demo fallback works smoothly.
- [ ] Test Print / Save as PDF on the Reports page.
