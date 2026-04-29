# AuraAI — Setup & Deployment Guide

## Stack
| Layer | Tech | Hosts on |
|-------|------|----------|
| Frontend | React + Vite + Tailwind | Vercel (free) |
| Backend | FastAPI (Python) | Railway (free tier) |
| Auth + DB | Supabase | Supabase (free tier) |
| Payments | Stripe | Stripe |
| AI | Claude Sonnet (Anthropic) | Anthropic API |

---

## Step 1 — Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** → paste the full contents of `supabase_schema.sql` → Run
3. Note down from **Project Settings → API**:
   - `Project URL` → `SUPABASE_URL` / `VITE_SUPABASE_URL`
   - `anon public` key → `VITE_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`
   - `JWT Secret` → `SUPABASE_JWT_SECRET`
4. Enable **Google OAuth** (optional): Auth → Providers → Google

---

## Step 2 — Anthropic API Key

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create an API key → `ANTHROPIC_API_KEY`

---

## Step 3 — Stripe

1. Create account at [stripe.com](https://stripe.com)
2. Create a **Product** → "AuraAI Pro" with price **$20/month** (recurring)
3. Copy the **Price ID** → `STRIPE_PRO_PRICE_ID` / `VITE_STRIPE_PRO_PRICE_ID`
4. Get **Secret key** → `STRIPE_SECRET_KEY`
5. Get **Publishable key** → `VITE_STRIPE_PUBLISHABLE_KEY`
6. Webhook secret comes after Step 4

---

## Step 4 — Deploy Backend to Railway

1. Push this repo to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Select the repo, set **Root Directory** to `backend`
4. Add environment variables (Settings → Variables):

```
ANTHROPIC_API_KEY=...
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
SUPABASE_JWT_SECRET=...
STRIPE_SECRET_KEY=...
STRIPE_PRO_PRICE_ID=...
FRONTEND_URL=https://your-app.vercel.app   ← fill after Step 5
STRIPE_WEBHOOK_SECRET=...                  ← fill after webhook setup
```

5. Copy the Railway public URL (e.g. `https://auraai-backend.railway.app`)

---

## Step 5 — Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com) → New Project → Import from GitHub
2. Set **Root Directory** to `frontend`
3. Add environment variables:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
VITE_API_URL=https://your-backend.railway.app
VITE_STRIPE_PUBLISHABLE_KEY=...
VITE_STRIPE_PRO_PRICE_ID=...
```

4. Deploy. Copy the Vercel URL.
5. Go back to Railway and update `FRONTEND_URL` with the Vercel URL.

---

## Step 6 — Stripe Webhook

1. In Stripe Dashboard → Developers → Webhooks → Add endpoint
2. URL: `https://your-backend.railway.app/billing/webhook`
3. Events to listen for:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `customer.subscription.paused`
4. Copy the **Signing Secret** → update `STRIPE_WEBHOOK_SECRET` in Railway

---

## Local Development

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env       # fill in your keys
uvicorn main:app --reload
```
Backend runs at http://localhost:8000

### Frontend
```bash
cd frontend
npm install
cp .env.example .env       # fill in your keys + VITE_API_URL=http://localhost:8000
npm run dev
```
Frontend runs at http://localhost:5173

---

## Monthly Message Reset

In Supabase Dashboard → Database → Extensions, enable **pg_cron**, then run:

```sql
SELECT cron.schedule(
  'reset-monthly-message-count',
  '0 0 1 * *',
  'UPDATE public.profiles SET messages_used_this_month = 0'
);
```

This resets the free-tier counter on the 1st of every month.
