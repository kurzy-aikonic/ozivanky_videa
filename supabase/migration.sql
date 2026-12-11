-- Ožívánky: objednávky, poptávky školek, úložiště kreseb a videí.
-- Přístup jen přes server (service role). Prohlížeč do tabulek nesahá.

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'ceka_na_platbu'
    check (status in ('ceka_na_platbu','zaplaceno','ve_vyrobe','ke_schvaleni','schvaleno','odeslano','zruseno')),
  customer_name text not null,
  customer_email text not null,
  voice text not null check (voice in ('zena','muz')),
  drawings_count int not null check (drawings_count between 3 and 6),
  drawing_paths text[] not null,
  story_brief text not null,
  characters text,
  story_parts text[] not null,
  price_czk int not null,
  stripe_session_id text unique,
  paid_at timestamptz,
  video_path text,
  production_note text,
  approved_at timestamptz,
  sent_at timestamptz,
  consent_terms boolean not null default false,
  consent_showcase boolean not null default false
);

create index if not exists orders_status_idx on public.orders (status, created_at);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  organization text not null,
  contact_name text not null,
  email text not null,
  phone text,
  children_count int,
  message text
);

alter table public.orders enable row level security;
alter table public.inquiries enable row level security;
-- Žádné politiky = anon a authenticated nemají přístup; service role RLS obchází.

insert into storage.buckets (id, name, public)
values ('kresby', 'kresby', false), ('videa', 'videa', false)
on conflict (id) do nothing;
