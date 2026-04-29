# AuraAI — AI Chatbot SaaS

![TrackWeight Demo](assets/trackweight_demo.png)

A full-stack AI chatbot platform built with FastAPI, React, Supabase, and Stripe.

## Stack
- **Backend**: FastAPI → Railway
- **Frontend**: React + Vite + Tailwind → Vercel
- **Auth & DB**: Supabase
- **Payments**: Stripe

## Features
- JWT auth via Supabase
- Conversation history
- Pro subscription (Stripe)
- Responsive chat UI

## Setup
```bash
# Backend
cd backend && pip install -r requirements.txt
cp .env.example .env  # fill in secrets
uvicorn main:app --reload

# Frontend
cd frontend && npm install
cp .env.example .env.local  # fill in secrets
npm run dev
```

## Deploy
- Backend → Railway (Procfile included)
- Frontend → Vercel (vercel.json included)
