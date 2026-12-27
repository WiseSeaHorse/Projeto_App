-- Fase 1: mercados, categorias e produtos.

create extension if not exists "pgcrypto";

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  phone text,
  address text,
  notes text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (btrim(name) <> ''),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.product_categories(id),
  name text not null check (btrim(name) <> ''),
  sku text,
  unit text not null check (unit in ('unidade', 'caixa', 'quilo', 'litro')),
  current_price numeric(12,2) not null check (current_price >= 0),
  active boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_sku_unique unique nulls not distinct (sku)
);

create table public.product_price_history (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete restrict,
  old_price numeric(12,2) not null,
  new_price numeric(12,2) not null,
  changed_at timestamptz not null default now()
);

create index customers_active_name_idx on public.customers (active, name);
create index products_active_name_idx on public.products (active, name);
create index products_category_idx on public.products (category_id);
create index product_price_history_product_idx on public.product_price_history (product_id, changed_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger customers_set_updated_at
before update on public.customers
for each row execute function public.set_updated_at();

create trigger product_categories_set_updated_at
before update on public.product_categories
for each row execute function public.set_updated_at();

create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create or replace function public.record_product_price_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.current_price is distinct from old.current_price then
    insert into public.product_price_history (
      product_id,
      old_price,
      new_price
    ) values (
      old.id,
      old.current_price,
      new.current_price
    );
  end if;

  return new;
end;
$$;

create trigger products_record_price_change
after update of current_price on public.products
for each row execute function public.record_product_price_change();

alter table public.customers enable row level security;
alter table public.product_categories enable row level security;
alter table public.products enable row level security;
alter table public.product_price_history enable row level security;

create policy "Public read customers"
on public.customers for select
using (true);

create policy "Public insert customers"
on public.customers for insert
with check (true);

create policy "Public update customers"
on public.customers for update
using (true)
with check (true);

create policy "Public read categories"
on public.product_categories for select
using (true);

create policy "Public insert categories"
on public.product_categories for insert
with check (true);

create policy "Public update categories"
on public.product_categories for update
using (true)
with check (true);

create policy "Public read products"
on public.products for select
using (true);

create policy "Public insert products"
on public.products for insert
with check (true);

create policy "Public update products"
on public.products for update
using (true)
with check (true);

create policy "Public read price history"
on public.product_price_history for select
using (true);
