create extension if not exists unaccent;

create table if not exists categories (
  id serial primary key,
  slug text not null unique,
  name text not null,
  description text not null default '',
  position int not null default 0,
  color text not null default '#8b5cf6',
  image_url text
);
alter table categories add column if not exists image_url text;

create table if not exists products (
  id serial primary key,
  ref text not null default '',
  slug text not null unique,
  name text not null,
  short_description text not null default '',
  description text not null default '',
  category_id int not null references categories(id),
  stone text not null default '',
  color text not null default '#a78bfa',
  origin text not null default '',
  properties text[] not null default '{}',
  price_cents int not null check (price_cents >= 0),
  compare_at_cents int check (compare_at_cents is null or compare_at_cents > 0),
  stock int not null default 0 check (stock >= 0),
  weight_g int not null default 50,
  image_url text,
  images text[] not null default '{}',
  featured boolean not null default false,
  is_new boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists products_category_idx on products(category_id);
create index if not exists products_active_idx on products(active, created_at desc);

create table if not exists stores (
  id serial primary key,
  slug text not null unique,
  name text not null,
  address text not null,
  postal_code text not null,
  city text not null,
  phone text not null,
  description text not null default '',
  maps_url text not null default '',
  position int not null default 0
);

create sequence if not exists order_number_seq start 1001;

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  number int not null unique default nextval('order_number_seq'),
  status text not null default 'pending'
    check (status in ('pending','paid','processing','shipped','ready','completed','cancelled')),
  payment_method text not null check (payment_method in ('card','store')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','paid','refunded')),
  email text not null,
  first_name text not null,
  last_name text not null,
  phone text not null default '',
  shipping_method text not null check (shipping_method in ('colissimo','europe','pickup')),
  pickup_store_id int references stores(id),
  address jsonb,
  note text not null default '',
  subtotal_cents int not null,
  shipping_cents int not null,
  total_cents int not null,
  stripe_session_id text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists orders_created_idx on orders(created_at desc);
create index if not exists orders_session_idx on orders(stripe_session_id);

create table if not exists order_items (
  id serial primary key,
  order_id uuid not null references orders(id) on delete cascade,
  product_id int not null references products(id),
  name text not null,
  ref text not null default '',
  unit_price_cents int not null,
  quantity int not null check (quantity > 0),
  image_url text
);
create index if not exists order_items_order_idx on order_items(order_id);

create table if not exists newsletter_subscribers (
  email text primary key,
  created_at timestamptz not null default now()
);

create table if not exists contact_messages (
  id serial primary key,
  name text not null,
  email text not null,
  subject text not null default '',
  message text not null,
  created_at timestamptz not null default now()
);

-- ---------- customer accounts ----------
create table if not exists users (
  id serial primary key,
  email text not null unique,
  password_hash text not null,
  first_name text not null default '',
  last_name text not null default '',
  phone text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists sessions (
  token_hash text primary key,
  user_id int not null references users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists sessions_user_idx on sessions(user_id);

-- ---------- promo codes & promotions (banners) ----------
create table if not exists coupons (
  id serial primary key,
  code text not null unique,
  kind text not null check (kind in ('free_shipping','percent','fixed')),
  value int not null default 0,                 -- percent (0-100) or cents for 'fixed'
  min_subtotal_cents int not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  max_uses int,
  used_count int not null default 0,
  active boolean not null default true,
  description text not null default ''
);
create table if not exists promotions (
  id serial primary key,
  slug text not null unique,
  title text not null,
  text text not null default '',
  detail text not null default '',
  code text not null default '',
  cta_label text not null default '',
  cta_url text not null default '',
  note text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  position int not null default 0,
  active boolean not null default true
);

alter table stores add column if not exists image_url text;
alter table stores add column if not exists hours jsonb not null default '[]';
alter table orders add column if not exists coupon_code text;
alter table orders add column if not exists discount_cents int not null default 0;
alter table orders add column if not exists user_id int references users(id) on delete set null;
create index if not exists orders_user_idx on orders(user_id);

-- ---------- back-office accounts ----------
create table if not exists admins (
  id serial primary key,
  email text not null unique,
  name text not null default '',
  password_hash text not null,
  created_at timestamptz not null default now(),
  last_login_at timestamptz
);
create table if not exists admin_sessions (
  token_hash text primary key,
  admin_id int not null references admins(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists admin_sessions_admin_idx on admin_sessions(admin_id);
