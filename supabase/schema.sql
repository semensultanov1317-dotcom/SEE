create table if not exists public.orders (
  id bigint generated always as identity primary key,
  order_number text not null unique,
  product_id text not null check (product_id in ('card', 'stand')),
  product_name text not null,
  unit_price integer not null check (unit_price > 0),
  quantity integer not null check (quantity between 1 and 14),
  total integer not null check (total = unit_price * quantity),
  business_name text not null,
  review_url text not null,
  contact text not null,
  status text not null default 'new' check (status in ('new', 'processing', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);
alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
create or replace function public.admin_order_stats()
returns json language sql security invoker set search_path = '' as $$
  select json_build_object(
    'total', count(*),
    'new', count(*) filter (where status = 'new'),
    'processing', count(*) filter (where status = 'processing'),
    'completed', count(*) filter (where status = 'completed'),
    'cancelled', count(*) filter (where status = 'cancelled'),
    'revenue', coalesce(sum(total) filter (where status = 'completed'), 0)
  ) from public.orders;
$$;
revoke all on function public.admin_order_stats() from public, anon, authenticated;
grant execute on function public.admin_order_stats() to service_role;
-- Vercel server functions access this table only with the server-side Supabase service role key.
