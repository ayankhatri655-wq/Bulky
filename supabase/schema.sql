-- Bulky v1.1 Supabase Database Schema
-- Run this in your Supabase SQL Editor to enable Cloud Sync.

create extension if not exists "pgcrypto";

-- 1. Users profile table (linked to auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  name text default 'Athlete',
  username text default 'bulky_lifter',
  bio text default '',
  avatar_uri text,
  weight_unit text default 'kg',
  default_rest_seconds integer default 90,
  theme text default 'dark',
  accent_theme text default 'blue',
  weekly_goal_workouts integer default 4,
  updated_at timestamptz default now()
);

-- 2. Custom & synced exercises
create table if not exists public.exercises (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  primary_muscle text not null,
  secondary_muscles jsonb default '[]'::jsonb,
  equipment text not null,
  exercise_type text not null,
  instructions jsonb default '[]'::jsonb,
  is_custom boolean default true,
  pinned_note text,
  updated_at timestamptz default now(),
  primary key (user_id, id)
);

-- 3. Routines
create table if not exists public.routines (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  folder text,
  notes text,
  exercises jsonb not null default '[]'::jsonb,
  updated_at timestamptz default now(),
  primary key (user_id, id)
);

-- 4. Workouts
create table if not exists public.workouts (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  notes text,
  photos jsonb default '[]'::jsonb,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  duration_seconds integer not null,
  routine_id text,
  exercises jsonb not null default '[]'::jsonb,
  updated_at timestamptz default now(),
  primary key (user_id, id)
);

-- 5. Workout Sets (normalized for analytics & queries)
create table if not exists public.workout_sets (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_id text not null,
  exercise_id text not null,
  set_index integer not null,
  set_type text not null default 'normal',
  weight_kg numeric,
  reps integer,
  band_colors jsonb,
  band_resistance text,
  completed boolean default true,
  is_pr boolean default false,
  created_at timestamptz default now(),
  primary key (user_id, id)
);

-- 6. Body Measurements & Weight Tracking
create table if not exists public.measurements (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_at timestamptz not null,
  weight_kg numeric,
  body_fat_pct numeric,
  chest_cm numeric,
  waist_cm numeric,
  hips_cm numeric,
  arms_cm numeric,
  thighs_cm numeric,
  notes text,
  updated_at timestamptz default now(),
  primary key (user_id, id)
);

-- 7. Progress Photos metadata
create table if not exists public.progress_photos (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  taken_at timestamptz not null,
  uri text not null,
  weight_kg numeric,
  label text,
  notes text,
  updated_at timestamptz default now(),
  primary key (user_id, id)
);

-- Enable Row Level Security
alter table public.users enable row level security;
alter table public.exercises enable row level security;
alter table public.routines enable row level security;
alter table public.workouts enable row level security;
alter table public.workout_sets enable row level security;
alter table public.measurements enable row level security;
alter table public.progress_photos enable row level security;

-- RLS Policies (users can only read/write their own rows)
create policy "Users own profile" on public.users for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "Users own exercises" on public.exercises for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users own routines" on public.routines for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users own workouts" on public.workouts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users own workout_sets" on public.workout_sets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users own measurements" on public.measurements for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users own progress_photos" on public.progress_photos for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
