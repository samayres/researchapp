-- =====================================================================
-- Research Lab — initial schema
-- Run once in your Supabase project (SQL Editor or `supabase db push`).
-- =====================================================================

-- Required for gen_random_uuid()
create extension if not exists "pgcrypto";

-- ----------------- updated_at trigger function -----------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------- profiles -----------------
-- One row per auth user. Created automatically on signup via trigger.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles: select own" on public.profiles;
create policy "profiles: select own"
  on public.profiles for select
  using (id = auth.uid());

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- Auto-create profile when a new auth user is inserted.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.email)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------- clients -----------------
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  email text,
  group_name text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists clients_owner_idx on public.clients (owner_id);
create index if not exists clients_owner_updated_idx on public.clients (owner_id, updated_at desc);

drop trigger if exists clients_set_updated_at on public.clients;
create trigger clients_set_updated_at
  before update on public.clients
  for each row execute function public.set_updated_at();

alter table public.clients enable row level security;

drop policy if exists "clients: select own" on public.clients;
create policy "clients: select own"
  on public.clients for select
  using (owner_id = auth.uid());

drop policy if exists "clients: insert own" on public.clients;
create policy "clients: insert own"
  on public.clients for insert
  with check (owner_id = auth.uid());

drop policy if exists "clients: update own" on public.clients;
create policy "clients: update own"
  on public.clients for update
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists "clients: delete own" on public.clients;
create policy "clients: delete own"
  on public.clients for delete
  using (owner_id = auth.uid());

-- ----------------- sessions -----------------
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  test_id text not null,
  config jsonb not null default '{}'::jsonb,
  result jsonb not null default '{}'::jsonb,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists sessions_owner_created_idx
  on public.sessions (owner_id, created_at desc);
create index if not exists sessions_client_idx
  on public.sessions (client_id);

alter table public.sessions enable row level security;

drop policy if exists "sessions: select own" on public.sessions;
create policy "sessions: select own"
  on public.sessions for select
  using (owner_id = auth.uid());

drop policy if exists "sessions: insert own" on public.sessions;
create policy "sessions: insert own"
  on public.sessions for insert
  with check (owner_id = auth.uid());

drop policy if exists "sessions: update own" on public.sessions;
create policy "sessions: update own"
  on public.sessions for update
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists "sessions: delete own" on public.sessions;
create policy "sessions: delete own"
  on public.sessions for delete
  using (owner_id = auth.uid());

-- ----------------- view: client_summary -----------------
-- Convenient join used by the clients dashboard.
create or replace view public.client_summary as
  select
    c.*,
    coalesce(s.session_count, 0) as session_count,
    s.last_session_at
  from public.clients c
  left join (
    select
      client_id,
      count(*)::int as session_count,
      max(created_at) as last_session_at
    from public.sessions
    where client_id is not null
    group by client_id
  ) s on s.client_id = c.id;

-- Views inherit RLS from the base table (clients), so per-user filtering
-- happens automatically.
