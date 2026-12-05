-- Supabase Postgres schema for Teach, Don't Tell
-- Row Level Security is enabled with NO anon/authenticated policies,
-- ensuring zero direct browser access. All access goes through server-side
-- API routes using the sb_secret_ key in the apikey header.

create table if not exists public.runs (
  id uuid primary key,
  turn integer not null default 0,
  done boolean not null default false,
  label text,
  state jsonb not null,
  view jsonb not null,
  teach integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.runs enable row level security;
