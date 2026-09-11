-- FIRST STAR HOTEL PRODUCTION STARTER
-- Run this in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.payment_settings (
  id uuid primary key default gen_random_uuid(),
  bank text not null default 'ธนาคารเกียรตินาคิน',
  account_name text not null default 'ฝ่ายการเงิน คุณ พรประเสริฐ',
  account_no text not null default '2086766481',
  promptpay text default '',
  qr_url text default '',
  coupon_code text default '',
  coupon_percent numeric(5,2) default 0,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_id text unique not null,
  room_type text not null,
  rate numeric(12,2) not null,
  room_qty integer not null default 1 check(room_qty>0),
  nights integer not null check(nights>0),
  branch text not null,
  check_in date not null,
  check_out date not null,
  adults integer not null default 1,
  children integer not null default 0,
  customer_name text not null,
  phone text not null,
  email text default '',
  request text default '',
  coupon_code text default '',
  subtotal numeric(12,2) not null,
  discount numeric(12,2) not null default 0,
  total numeric(12,2) not null,
  slip_path text default '',
  status text not null default 'PENDING PAYMENT',
  created_at timestamptz not null default now()
);

insert into public.payment_settings (bank,account_name,account_no,active)
select 'ธนาคารเกียรตินาคิน','ฝ่ายการเงิน คุณ พรประเสริฐ','2086766481',true
where not exists(select 1 from public.payment_settings);

alter table public.payment_settings enable row level security;
alter table public.bookings enable row level security;

-- Customer: only read active payment settings and create booking.
create policy "public read active payment settings"
on public.payment_settings for select using(active=true);

create policy "public create booking"
on public.bookings for insert with check(true);

-- IMPORTANT:
-- These policies allow authenticated users to read/update bookings.
-- For production, create a dedicated admin role/claim and replace auth.role()
-- with a stricter authorization rule before public launch.
create policy "authenticated read bookings"
on public.bookings for select using(auth.role()='authenticated');

create policy "authenticated update bookings"
on public.bookings for update using(auth.role()='authenticated');

-- Storage setup:
-- Create bucket payment-qr as PUBLIC.
-- Create bucket payment-slips as PRIVATE.
-- Then add Storage policies:
--
-- payment-qr:
-- authenticated admins: INSERT/UPDATE/DELETE
-- public: SELECT
--
-- payment-slips:
-- public: INSERT only (prefer size/type restrictions)
-- authenticated admins: SELECT
--
-- Do not make payment-slips public.