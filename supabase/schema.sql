-- MenuProfit AI - schema iniziale Supabase/PostgreSQL
-- Esegui questo file in Supabase > SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  created_at timestamptz default now()
);

create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text not null unique,
  currency text not null default 'EUR',
  created_at timestamptz default now()
);

create table if not exists public.restaurant_members (
  restaurant_id uuid references public.restaurants(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'admin', 'staff')),
  created_at timestamptz default now(),
  primary key (restaurant_id, user_id)
);

create table if not exists public.ingredients (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  unit text not null default 'kg',
  cost_per_unit numeric(12,4) not null default 0,
  supplier text,
  allergens text[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.dishes (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  category text,
  price numeric(12,2) not null default 0,
  monthly_sales_estimate integer not null default 0,
  description_it text,
  description_en text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.dish_ingredients (
  id uuid primary key default gen_random_uuid(),
  dish_id uuid not null references public.dishes(id) on delete cascade,
  ingredient_id uuid not null references public.ingredients(id) on delete cascade,
  quantity_per_portion numeric(12,4) not null default 0,
  created_at timestamptz default now()
);

create table if not exists public.menus (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null default 'Menu principale',
  slug text not null,
  is_public boolean not null default true,
  created_at timestamptz default now(),
  unique (restaurant_id, slug)
);

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  menu_id uuid not null references public.menus(id) on delete cascade,
  dish_id uuid not null references public.dishes(id) on delete cascade,
  sort_order integer not null default 0,
  created_at timestamptz default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references public.restaurants(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  stripe_customer_id text,
  stripe_subscription_id text,
  plan text default 'starter',
  status text default 'trialing',
  current_period_end timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.ai_generations (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references public.restaurants(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  generation_type text not null,
  prompt jsonb,
  output text,
  created_at timestamptz default now()
);

create or replace function public.is_restaurant_member(target_restaurant uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.restaurant_members rm
    where rm.restaurant_id = target_restaurant
      and rm.user_id = auth.uid()
  );
$$;

create or replace function public.is_restaurant_owner(target_restaurant uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.restaurant_members rm
    where rm.restaurant_id = target_restaurant
      and rm.user_id = auth.uid()
      and rm.role = 'owner'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.add_restaurant_owner_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.restaurant_members (restaurant_id, user_id, role)
  values (new.id, new.owner_id, 'owner')
  on conflict (restaurant_id, user_id) do nothing;
  insert into public.menus (restaurant_id, name, slug, is_public)
  values (new.id, 'Menu principale', 'menu-principale', true)
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_restaurant_created on public.restaurants;
create trigger on_restaurant_created
after insert on public.restaurants
for each row execute function public.add_restaurant_owner_member();

alter table public.profiles enable row level security;
alter table public.restaurants enable row level security;
alter table public.restaurant_members enable row level security;
alter table public.ingredients enable row level security;
alter table public.dishes enable row level security;
alter table public.dish_ingredients enable row level security;
alter table public.menus enable row level security;
alter table public.menu_items enable row level security;
alter table public.subscriptions enable row level security;
alter table public.ai_generations enable row level security;

-- Profiles
create policy "profiles_select_own" on public.profiles for select using (id = auth.uid());
create policy "profiles_update_own" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

-- Restaurants
create policy "restaurants_select_member_or_public" on public.restaurants for select using (true);
-- Nota: questa policy permette la lettura pubblica dei dati base del locale per il menu QR.
-- In produzione conviene creare una view pubblica che esponga solo name/slug/currency.
create policy "restaurants_insert_owner" on public.restaurants for insert with check (owner_id = auth.uid());
create policy "restaurants_update_owner" on public.restaurants for update using (public.is_restaurant_owner(id)) with check (public.is_restaurant_owner(id));
create policy "restaurants_delete_owner" on public.restaurants for delete using (public.is_restaurant_owner(id));

-- Members
create policy "members_select_member" on public.restaurant_members for select using (public.is_restaurant_member(restaurant_id));
create policy "members_insert_owner" on public.restaurant_members for insert with check (public.is_restaurant_owner(restaurant_id) or user_id = auth.uid());
create policy "members_update_owner" on public.restaurant_members for update using (public.is_restaurant_owner(restaurant_id)) with check (public.is_restaurant_owner(restaurant_id));
create policy "members_delete_owner" on public.restaurant_members for delete using (public.is_restaurant_owner(restaurant_id));

-- Ingredients
create policy "ingredients_select_member" on public.ingredients for select using (public.is_restaurant_member(restaurant_id));
create policy "ingredients_insert_member" on public.ingredients for insert with check (public.is_restaurant_member(restaurant_id));
create policy "ingredients_update_member" on public.ingredients for update using (public.is_restaurant_member(restaurant_id)) with check (public.is_restaurant_member(restaurant_id));
create policy "ingredients_delete_member" on public.ingredients for delete using (public.is_restaurant_member(restaurant_id));

-- Dishes
create policy "dishes_select_member" on public.dishes for select using (public.is_restaurant_member(restaurant_id));
create policy "dishes_insert_member" on public.dishes for insert with check (public.is_restaurant_member(restaurant_id));
create policy "dishes_update_member" on public.dishes for update using (public.is_restaurant_member(restaurant_id)) with check (public.is_restaurant_member(restaurant_id));
create policy "dishes_delete_member" on public.dishes for delete using (public.is_restaurant_member(restaurant_id));

-- Dish ingredients inherit access through dish restaurant
create policy "dish_ingredients_select_member" on public.dish_ingredients for select using (
  exists (select 1 from public.dishes d where d.id = dish_id and public.is_restaurant_member(d.restaurant_id))
);
create policy "dish_ingredients_insert_member" on public.dish_ingredients for insert with check (
  exists (select 1 from public.dishes d where d.id = dish_id and public.is_restaurant_member(d.restaurant_id))
);
create policy "dish_ingredients_update_member" on public.dish_ingredients for update using (
  exists (select 1 from public.dishes d where d.id = dish_id and public.is_restaurant_member(d.restaurant_id))
) with check (
  exists (select 1 from public.dishes d where d.id = dish_id and public.is_restaurant_member(d.restaurant_id))
);
create policy "dish_ingredients_delete_member" on public.dish_ingredients for delete using (
  exists (select 1 from public.dishes d where d.id = dish_id and public.is_restaurant_member(d.restaurant_id))
);

-- Menus. Public menu data is read via service/server or selected by members in dashboard.
create policy "menus_select_member_or_public" on public.menus for select using (is_public = true or public.is_restaurant_member(restaurant_id));
create policy "menus_insert_member" on public.menus for insert with check (public.is_restaurant_member(restaurant_id));
create policy "menus_update_member" on public.menus for update using (public.is_restaurant_member(restaurant_id)) with check (public.is_restaurant_member(restaurant_id));
create policy "menus_delete_member" on public.menus for delete using (public.is_restaurant_member(restaurant_id));

create policy "menu_items_select_public_or_member" on public.menu_items for select using (
  exists (select 1 from public.menus m where m.id = menu_id and (m.is_public = true or public.is_restaurant_member(m.restaurant_id)))
);
create policy "menu_items_insert_member" on public.menu_items for insert with check (
  exists (select 1 from public.menus m where m.id = menu_id and public.is_restaurant_member(m.restaurant_id))
);
create policy "menu_items_update_member" on public.menu_items for update using (
  exists (select 1 from public.menus m where m.id = menu_id and public.is_restaurant_member(m.restaurant_id))
) with check (
  exists (select 1 from public.menus m where m.id = menu_id and public.is_restaurant_member(m.restaurant_id))
);
create policy "menu_items_delete_member" on public.menu_items for delete using (
  exists (select 1 from public.menus m where m.id = menu_id and public.is_restaurant_member(m.restaurant_id))
);

-- Public dish visibility for digital menus: allow public select only for dishes connected to a public menu.
create policy "dishes_select_public_menu" on public.dishes for select using (
  exists (
    select 1 from public.menu_items mi
    join public.menus m on m.id = mi.menu_id
    where mi.dish_id = dishes.id and m.is_public = true
  )
);

-- Subscriptions and AI logs
create policy "subscriptions_select_member" on public.subscriptions for select using (public.is_restaurant_member(restaurant_id));
create policy "subscriptions_insert_member" on public.subscriptions for insert with check (public.is_restaurant_member(restaurant_id));
create policy "subscriptions_update_member" on public.subscriptions for update using (public.is_restaurant_member(restaurant_id)) with check (public.is_restaurant_member(restaurant_id));

create policy "ai_select_member" on public.ai_generations for select using (public.is_restaurant_member(restaurant_id));
create policy "ai_insert_member" on public.ai_generations for insert with check (public.is_restaurant_member(restaurant_id) and user_id = auth.uid());

-- View utile per food cost
create or replace view public.dish_costs as
select
  d.id as dish_id,
  d.restaurant_id,
  d.name,
  d.category,
  d.price,
  d.monthly_sales_estimate,
  coalesce(sum(di.quantity_per_portion * i.cost_per_unit), 0) as food_cost,
  d.price - coalesce(sum(di.quantity_per_portion * i.cost_per_unit), 0) as gross_margin,
  case when d.price > 0 then round((coalesce(sum(di.quantity_per_portion * i.cost_per_unit), 0) / d.price) * 100, 2) else 0 end as food_cost_percentage
from public.dishes d
left join public.dish_ingredients di on di.dish_id = d.id
left join public.ingredients i on i.id = di.ingredient_id
group by d.id;
