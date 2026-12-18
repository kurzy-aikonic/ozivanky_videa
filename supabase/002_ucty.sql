-- Účty zákazníků: objednávka patří uživateli (Supabase Auth), účet se zakládá po zaplacení.
alter table public.orders add column if not exists user_id uuid references auth.users(id) on delete set null;
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);

-- Najde účet podle e-mailu. Volá jen server (service role), veřejnosti není dostupné.
create or replace function public.user_id_by_email(p_email text)
returns uuid
language sql
security definer
set search_path = ''
stable
as $$
  select id from auth.users where lower(email) = lower(p_email) limit 1;
$$;
revoke all on function public.user_id_by_email(text) from public, anon, authenticated;
grant execute on function public.user_id_by_email(text) to service_role;
