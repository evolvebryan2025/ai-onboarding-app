-- AI Tech Onboarding App — database schema
-- Run in the Supabase SQL editor. RLS keeps each client scoped to their own rows.

-- 1. Clients (one row per logged-in business)
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  business_name text,
  website text,
  use_case text,                       -- e.g. 'onboarding' | 'interview' | custom
  provider text default 'openai',      -- 'openai' | 'openrouter'
  provider_key text,                   -- client's OWN api key (encrypt at rest in prod)
  created_at timestamptz default now()
);

-- 2. Onboarding conversations (the agent chat — NOT a form)
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  messages jsonb not null default '[]'::jsonb,   -- [{role, content}]
  collected jsonb not null default '{}'::jsonb,  -- {business, offer, location, icp, services[]}
  status text default 'in_progress',             -- 'in_progress' | 'complete'
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3. Agent prompts (persona + onboarding prompt edited in the playground)
create table if not exists public.agent_prompts (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  persona text not null default '',
  agent_prompt text not null default '',
  updated_at timestamptz default now()
);

-- 4. Generated assets (copy, email, landing-page prompt, graphics prompts, breakdown)
create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  kind text not null,                  -- 'ad_copy' | 'email' | 'landing_prompt' | 'graphics' | 'breakdown'
  title text,
  body text,
  created_at timestamptz default now()
);

-- 5. Leads captured by the promo funnel pop-up
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text,
  email text not null,
  source text default 'promo_funnel',
  created_at timestamptz default now()
);

-- Row Level Security
alter table public.clients enable row level security;
alter table public.conversations enable row level security;
alter table public.agent_prompts enable row level security;
alter table public.assets enable row level security;
alter table public.leads enable row level security;

-- Clients: a user sees only their own client rows
create policy "own client" on public.clients
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Child tables: scoped through the owning client
create policy "own conversations" on public.conversations
  for all using (exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid()));

create policy "own prompts" on public.agent_prompts
  for all using (exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid()));

create policy "own assets" on public.assets
  for all using (exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid()));

-- Leads: anyone can insert (public funnel), no one can read without service role
create policy "public insert leads" on public.leads
  for insert with check (true);
