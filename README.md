# Pace — Productivity Tracker

React + Vite app backed by Supabase (Postgres + Auth + Realtime), deployable to Vercel.
Works across phone, tablet, and laptop simultaneously — changes made on one device sync
to the others live.

## 1. Create your Supabase project

1. Go to https://supabase.com → New project. Pick any name/region, save the DB password.
2. Once it's ready, open **SQL Editor** → New query → paste the contents of
   `supabase/schema.sql` → Run. This creates the tables, locks each row to its owner
   (Row Level Security), and turns on realtime sync.
3. Go to **Project Settings → API**. You'll need:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`
4. (Recommended) Under **Authentication → Providers → Email**, you can turn OFF
   "Confirm email" while testing, so signup logs you straight in without needing to
   click a confirmation link. Turn it back on before sharing the app publicly.

## 2. Run locally

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase URL + anon key
npm run dev
```

Open the printed local URL, sign up with an email + password, and start adding goals.
Open the same URL on your phone (or another browser) and log in with the same account —
you'll see the same data, and it updates live.

## 3. Deploy to Vercel

1. Push this folder to a GitHub repo.
2. In Vercel: **New Project** → import the repo. Vercel auto-detects Vite — no config needed.
3. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy. You'll get a `https://your-app.vercel.app` URL — open it on your phone and
   laptop, log into the same account on both, and they'll stay in sync.

## How the data model works

- `goals` — one row per target, with a `category` of `daily`, `weekly`, `monthly`, or
  `custom` (custom goals also store a `days` value). Each category's completion ring
  is computed client-side from `completed / total` for that category.
- `timers` — one row per activity. `running` + `start_ts` let the app compute elapsed
  time live without writing to the database every second; a write only happens on
  start/stop, so the total is accurate on refresh or on another device.
- `counters` — one row per counter, storing a `ticks` boolean array of length `target`.

All three tables have Row Level Security enabled, so a user can only ever read or write
their own rows (`auth.uid() = user_id`), and the app subscribes to Postgres changes
scoped to the logged-in user for real-time sync between devices.

## Notes / next steps you might want

- Daily/weekly/monthly goals currently don't auto-reset — completing "Today's" goal
  keeps it checked until you delete it. Say the word if you want automatic resets
  (e.g. daily goals clear at midnight, weekly on Monday) — it's a small addition.
- Email confirmation is on by default in Supabase; disable it in the dashboard if you
  want frictionless signup, or leave it on for real security once you share this beyond
  yourself.

