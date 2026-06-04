-- Restaurant Table Reservation System — Supabase schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL → New query)

-- Extensions
create extension if not exists "uuid-ossp";

-- Tables
create table if not exists public.restaurant_tables (
  id uuid primary key default uuid_generate_v4(),
  table_number integer not null unique,
  capacity integer not null check (capacity > 0),
  status text not null default 'available'
    check (status in ('available', 'occupied', 'maintenance')),
  created_at timestamptz not null default now()
);

create table if not exists public.reservations (
  id uuid primary key default uuid_generate_v4(),
  customer_name text not null,
  email text not null,
  phone text not null,
  reservation_date date not null,
  reservation_time time not null,
  guests integer not null check (guests > 0),
  table_id uuid not null references public.restaurant_tables (id) on delete restrict,
  status text not null default 'Pending'
    check (status in ('Pending', 'Confirmed', 'Cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists idx_reservations_date on public.reservations (reservation_date);
create index if not exists idx_reservations_email on public.reservations (lower(email));
create index if not exists idx_reservations_table_slot
  on public.reservations (table_id, reservation_date, reservation_time)
  where status <> 'Cancelled';

-- Row Level Security
alter table public.restaurant_tables enable row level security;
alter table public.reservations enable row level security;

-- Anyone can read tables
create policy "Public read restaurant_tables"
  on public.restaurant_tables for select
  to anon, authenticated
  using (true);

-- Admins manage tables
create policy "Admins manage restaurant_tables"
  on public.restaurant_tables for all
  to authenticated
  using (true)
  with check (true);

-- Anyone can create reservations
create policy "Public insert reservations"
  on public.reservations for insert
  to anon, authenticated
  with check (true);

-- Admins full access to reservations
create policy "Admins read reservations"
  on public.reservations for select
  to authenticated
  using (true);

create policy "Admins update reservations"
  on public.reservations for update
  to authenticated
  using (true)
  with check (true);

create policy "Admins delete reservations"
  on public.reservations for delete
  to authenticated
  using (true);

-- Customer lookup / cancel via SECURITY DEFINER functions (no direct anon SELECT)
create or replace function public.get_reservations_by_email(customer_email text)
returns setof public.reservations
language sql
security definer
set search_path = public
as $$
  select *
  from public.reservations
  where lower(email) = lower(trim(customer_email))
  order by reservation_date desc, reservation_time desc;
$$;

create or replace function public.cancel_reservation_by_email(
  reservation_id uuid,
  customer_email text
)
returns public.reservations
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_row public.reservations;
begin
  update public.reservations
  set status = 'Cancelled'
  where id = reservation_id
    and lower(email) = lower(trim(customer_email))
    and status <> 'Cancelled'
  returning * into updated_row;

  if updated_row.id is null then
    raise exception 'Reservation not found or already cancelled';
  end if;

  return updated_row;
end;
$$;

create or replace function public.get_available_tables(
  p_date date,
  p_time time,
  p_guests integer
)
returns setof public.restaurant_tables
language sql
security definer
set search_path = public
as $$
  select t.*
  from public.restaurant_tables t
  where t.status = 'available'
    and t.capacity >= p_guests
    and not exists (
      select 1
      from public.reservations r
      where r.table_id = t.id
        and r.reservation_date = p_date
        and r.reservation_time = p_time
        and r.status <> 'Cancelled'
    )
  order by t.table_number;
$$;

create or replace function public.get_reservation_by_id(reservation_id uuid)
returns public.reservations
language sql
security definer
set search_path = public
as $$
  select * from public.reservations where id = reservation_id limit 1;
$$;

create or replace function public.create_reservation(
  p_customer_name text,
  p_email text,
  p_phone text,
  p_date date,
  p_time time,
  p_guests integer,
  p_table_id uuid
)
returns public.reservations
language plpgsql
security definer
set search_path = public
as $$
declare
  new_row public.reservations;
  table_ok boolean;
begin
  select exists (
    select 1 from public.get_available_tables(p_date, p_time, p_guests) t
    where t.id = p_table_id
  ) into table_ok;

  if not table_ok then
    raise exception 'Table is not available for the selected date and time';
  end if;

  insert into public.reservations (
    customer_name, email, phone, reservation_date, reservation_time,
    guests, table_id, status
  ) values (
    trim(p_customer_name), trim(p_email), trim(p_phone),
    p_date, p_time, p_guests, p_table_id, 'Pending'
  )
  returning * into new_row;

  return new_row;
end;
$$;

grant execute on function public.get_reservations_by_email(text) to anon, authenticated;
grant execute on function public.cancel_reservation_by_email(uuid, text) to anon, authenticated;
grant execute on function public.get_available_tables(date, time, integer) to anon, authenticated;
grant execute on function public.get_reservation_by_id(uuid) to anon, authenticated;
grant execute on function public.create_reservation(text, text, text, date, time, integer, uuid) to anon, authenticated;
