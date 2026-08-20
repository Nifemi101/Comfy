-- ============================================================
-- COMFY HOTEL MANAGEMENT PLATFORM
-- INITIAL DATABASE MIGRATION
-- ============================================================

-- ============================================================
-- 1. ENUM TYPES
-- ============================================================

create type room_status as enum (
  'available',
  'occupied',
  'maintenance',
  'out_of_order'
);

create type booking_status as enum (
  'pending',
  'confirmed',
  'checked_in',
  'checked_out',
  'cancelled'
);

create type payment_status as enum (
  'pending',
  'paid',
  'refunded',
  'failed'
);

create type admin_role as enum (
  'owner',
  'manager',
  'staff'
);


-- ============================================================
-- 2. HOTELS
-- ============================================================

create table hotels (
  id uuid primary key default gen_random_uuid(),

  name text not null,
  description text,

  address text,
  city text,
  country text,

  phone text,
  email text,

  check_in_time time not null default '14:00',
  check_out_time time not null default '11:00',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


-- ============================================================
-- 3. HOTEL SETTINGS
-- ============================================================

create table hotel_settings (
  id uuid primary key default gen_random_uuid(),

  hotel_id uuid not null unique
    references hotels(id) on delete cascade,

  currency text not null default 'NGN',
  timezone text not null default 'Africa/Lagos',

  tax_percentage numeric(5,2) not null default 0,
  service_charge_percentage numeric(5,2) not null default 0,

  cancellation_policy text,
  booking_policy text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint valid_tax_percentage
    check (tax_percentage >= 0 and tax_percentage <= 100),

  constraint valid_service_charge_percentage
    check (
      service_charge_percentage >= 0
      and service_charge_percentage <= 100
    )
);


-- ============================================================
-- 4. ROOM TYPES
-- ============================================================

create table room_types (
  id uuid primary key default gen_random_uuid(),

  hotel_id uuid not null
    references hotels(id) on delete cascade,

  name text not null,
  description text,

  base_price numeric(10,2) not null,

  capacity int not null default 2,

  bed_type text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint valid_base_price
    check (base_price >= 0),

  constraint valid_capacity
    check (capacity > 0),

  unique (id, hotel_id)
);


-- ============================================================
-- 5. PHYSICAL ROOMS
-- ============================================================

create table rooms (
  id uuid primary key default gen_random_uuid(),

  hotel_id uuid not null
    references hotels(id) on delete cascade,

  room_type_id uuid not null,

  room_number text not null,
  floor int,

  status room_status not null default 'available',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (hotel_id, room_number),

  unique (id, hotel_id, room_type_id),

  constraint rooms_room_type_fk
    foreign key (room_type_id, hotel_id)
    references room_types(id, hotel_id)
    on delete cascade
);


-- ============================================================
-- 6. AMENITIES
-- ============================================================

create table amenities (
  id uuid primary key default gen_random_uuid(),

  name text not null unique,
  icon text,

  created_at timestamptz not null default now()
);


-- ============================================================
-- 7. ROOM TYPE AMENITIES
-- ============================================================

create table room_type_amenities (
  room_type_id uuid not null
    references room_types(id) on delete cascade,

  amenity_id uuid not null
    references amenities(id) on delete cascade,

  primary key (room_type_id, amenity_id)
);


-- ============================================================
-- 8. ROOM IMAGES
-- ============================================================

create table room_images (
  id uuid primary key default gen_random_uuid(),

  room_type_id uuid not null
    references room_types(id) on delete cascade,

  url text not null,
  alt_text text,

  sort_order int not null default 0,

  is_cover boolean not null default false,

  created_at timestamptz not null default now()
);


-- Only one cover image per room type
create unique index one_cover_image_per_room_type
on room_images(room_type_id)
where is_cover = true;


-- ============================================================
-- 9. GUESTS
-- ============================================================

create table guests (
  id uuid primary key default gen_random_uuid(),

  full_name text not null,
  email text not null,
  phone text,

  created_at timestamptz not null default now()
);


-- ============================================================
-- 10. BOOKINGS
-- ============================================================

create table bookings (
  id uuid primary key default gen_random_uuid(),

  hotel_id uuid not null
    references hotels(id) on delete cascade,

  room_type_id uuid not null,

  room_id uuid,

  guest_id uuid not null
    references guests(id),

  check_in date not null,
  check_out date not null,

  guests_count int not null default 1,

  status booking_status not null default 'pending',

  total_amount numeric(10,2) not null,

  payment_status payment_status not null default 'pending',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint valid_date_range
    check (check_out > check_in),

  constraint valid_guest_count
    check (guests_count > 0),

  constraint valid_total_amount
    check (total_amount >= 0),

  constraint bookings_room_type_fk
    foreign key (room_type_id, hotel_id)
    references room_types(id, hotel_id),

  constraint bookings_room_fk
    foreign key (room_id, hotel_id, room_type_id)
    references rooms(id, hotel_id, room_type_id)
);


-- ============================================================
-- 11. PAYMENTS
-- ============================================================

create table payments (
  id uuid primary key default gen_random_uuid(),

  booking_id uuid not null
    references bookings(id) on delete cascade,

  amount numeric(10,2) not null,

  method text,

  status payment_status not null default 'pending',

  reference text,

  created_at timestamptz not null default now(),

  constraint valid_payment_amount
    check (amount > 0)
);


-- ============================================================
-- 12. ADMINS
-- ============================================================

create table admins (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null unique
    references auth.users(id) on delete cascade,

  hotel_id uuid
    references hotels(id) on delete cascade,

  full_name text,

  role admin_role not null default 'manager',

  created_at timestamptz not null default now()
);


-- ============================================================
-- 13. INDEXES
-- ============================================================

create index room_types_hotel_id_idx on room_types(hotel_id);
create index rooms_hotel_id_idx on rooms(hotel_id);
create index rooms_room_type_id_idx on rooms(room_type_id);
create index rooms_status_idx on rooms(status);
create index room_type_amenities_amenity_id_idx on room_type_amenities(amenity_id);
create index room_images_room_type_id_idx on room_images(room_type_id);
create index guests_email_idx on guests(email);
create index bookings_hotel_id_idx on bookings(hotel_id);
create index bookings_room_type_id_idx on bookings(room_type_id);
create index bookings_room_id_idx on bookings(room_id);
create index bookings_guest_id_idx on bookings(guest_id);
create index bookings_dates_idx on bookings(check_in, check_out);
create index bookings_status_idx on bookings(status);
create index bookings_payment_status_idx on bookings(payment_status);
create index payments_booking_id_idx on payments(booking_id);
create index admins_hotel_id_idx on admins(hotel_id);
create index admins_user_id_idx on admins(user_id);


-- ============================================================
-- 14. UPDATED_AT TRIGGER
-- ============================================================

create or replace function update_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger hotels_updated_at
before update on hotels
for each row execute function update_updated_at();

create trigger hotel_settings_updated_at
before update on hotel_settings
for each row execute function update_updated_at();

create trigger room_types_updated_at
before update on room_types
for each row execute function update_updated_at();

create trigger rooms_updated_at
before update on rooms
for each row execute function update_updated_at();

create trigger bookings_updated_at
before update on bookings
for each row execute function update_updated_at();


-- ============================================================
-- 15. ENABLE ROW LEVEL SECURITY
-- ============================================================

alter table hotels enable row level security;
alter table hotel_settings enable row level security;
alter table room_types enable row level security;
alter table rooms enable row level security;
alter table amenities enable row level security;
alter table room_type_amenities enable row level security;
alter table room_images enable row level security;
alter table guests enable row level security;
alter table bookings enable row level security;
alter table payments enable row level security;
alter table admins enable row level security;


-- ============================================================
-- 16. ADMIN ACCESS HELPER
-- ============================================================

create or replace function is_hotel_admin(
  target_hotel_id uuid
)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from admins
    where admins.user_id = auth.uid()
      and (
        admins.hotel_id = target_hotel_id
        or admins.hotel_id is null
      )
  );
$$;


-- ============================================================
-- 17. PUBLIC READ POLICIES
-- ============================================================

create policy "Public can view hotels"
on hotels for select to anon, authenticated using (true);

create policy "Public can view room types"
on room_types for select to anon, authenticated using (true);

create policy "Public can view available rooms"
on rooms for select to anon, authenticated
using (status = 'available');

create policy "Public can view amenities"
on amenities for select to anon, authenticated using (true);

create policy "Public can view room type amenities"
on room_type_amenities for select to anon, authenticated using (true);

create policy "Public can view room images"
on room_images for select to anon, authenticated using (true);


-- ============================================================
-- 18. ADMIN POLICIES
-- ============================================================

create policy "Admins can manage hotels"
on hotels for all to authenticated
using (is_hotel_admin(id))
with check (is_hotel_admin(id));

create policy "Admins can manage hotel settings"
on hotel_settings for all to authenticated
using (is_hotel_admin(hotel_id))
with check (is_hotel_admin(hotel_id));

create policy "Admins can manage room types"
on room_types for all to authenticated
using (is_hotel_admin(hotel_id))
with check (is_hotel_admin(hotel_id));

create policy "Admins can manage rooms"
on rooms for all to authenticated
using (is_hotel_admin(hotel_id))
with check (is_hotel_admin(hotel_id));

create policy "Admins can manage amenities"
on amenities for all to authenticated
using (exists (select 1 from admins where admins.user_id = auth.uid()))
with check (exists (select 1 from admins where admins.user_id = auth.uid()));

create policy "Admins can manage room type amenities"
on room_type_amenities for all to authenticated
using (
  exists (
    select 1 from room_types
    where room_types.id = room_type_amenities.room_type_id
      and is_hotel_admin(room_types.hotel_id)
  )
)
with check (
  exists (
    select 1 from room_types
    where room_types.id = room_type_amenities.room_type_id
      and is_hotel_admin(room_types.hotel_id)
  )
);

create policy "Admins can manage room images"
on room_images for all to authenticated
using (
  exists (
    select 1 from room_types
    where room_types.id = room_images.room_type_id
      and is_hotel_admin(room_types.hotel_id)
  )
)
with check (
  exists (
    select 1 from room_types
    where room_types.id = room_images.room_type_id
      and is_hotel_admin(room_types.hotel_id)
  )
);

create policy "Admins can manage guests"
on guests for all to authenticated
using (exists (select 1 from admins where admins.user_id = auth.uid()))
with check (exists (select 1 from admins where admins.user_id = auth.uid()));

create policy "Admins can manage bookings"
on bookings for all to authenticated
using (is_hotel_admin(hotel_id))
with check (is_hotel_admin(hotel_id));

create policy "Admins can manage payments"
on payments for all to authenticated
using (
  exists (
    select 1 from bookings
    where bookings.id = payments.booking_id
      and is_hotel_admin(bookings.hotel_id)
  )
)
with check (
  exists (
    select 1 from bookings
    where bookings.id = payments.booking_id
      and is_hotel_admin(bookings.hotel_id)
  )
);

-- FIXED: was self-referencing `admins` inside its own policy,
-- which triggers "infinite recursion detected in policy for
-- relation admins". Routed through is_hotel_admin() (security
-- definer) instead, same as every other table's policy.
create policy "Admins can view admin records"
on admins
for select
to authenticated
using (
  user_id = auth.uid()
  or is_hotel_admin(hotel_id)
);


-- ============================================================
-- END
-- ============================================================
