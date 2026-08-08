

create extension if not exists "pgcrypto";

-- ---------- Tables ----------
create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in ('daily','weekly','monthly','custom')),
  title text not null,
  completed boolean not null default false,
  days int,
  created_at timestamptz not null default now()
);

create table if not exists timers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  total_seconds numeric not null default 0,
  running boolean not null default false,
  start_ts timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists counters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  target int not null default 1,
  ticks jsonb not null default '[]',
  created_at timestamptz not null default now()
);

-- ---------- Row Level Security ----------
-- Ensures each user can only ever see/edit their own rows.
alter table goals enable row level security;
alter table timers enable row level security;
alter table counters enable row level security;

create policy "individual access goals" on goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "individual access timers" on timers
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "individual access counters" on counters
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------- Realtime ----------
-- Lets the app push live updates between phone and laptop.
alter publication supabase_realtime add table goals;
alter publication supabase_realtime add table timers;
alter publication supabase_realtime add table counters;


-- new "Day Tracker" feature.


create table if not exists day_trackers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  start_date date not null,
  created_at timestamptz not null default now()
);

alter table day_trackers enable row level security;

create policy "individual access day_trackers" on day_trackers
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter publication supabase_realtime add table day_trackers;