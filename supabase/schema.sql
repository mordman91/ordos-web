-- Enable UUID
create extension if not exists "uuid-ossp";

-- Profiles (extends Supabase auth.users)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('homeowner', 'contractor')),
  full_name text not null,
  phone text,
  created_at timestamptz default now()
);

-- Contractor profiles
create table contractor_profiles (
  id uuid primary key references profiles(id) on delete cascade,
  business_name text not null,
  trade text not null,
  license_number text,
  service_area text,
  bio text,
  verified boolean default false,
  created_at timestamptz default now()
);

-- Properties
create table properties (
  id uuid primary key default uuid_generate_v4(),
  address_line text not null,
  city text not null,
  state text not null default 'MO',
  zip text,
  year_built integer,
  created_at timestamptz default now(),
  unique(address_line, city, state)
);

-- Property claims (homeowner owns this property)
create table property_claims (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade,
  property_id uuid references properties(id) on delete cascade,
  created_at timestamptz default now(),
  unique(user_id, property_id)
);

-- Work records (core of the platform)
create table work_records (
  id uuid primary key default uuid_generate_v4(),
  property_id uuid references properties(id) on delete cascade not null,
  logged_by uuid references profiles(id),
  contractor_profile_id uuid references contractor_profiles(id),
  title text not null,
  description text,
  category text not null,
  work_date date not null,
  contractor_name text,
  permit_number text,
  verified boolean default false,
  created_at timestamptz default now()
);

-- Work photos
create table work_photos (
  id uuid primary key default uuid_generate_v4(),
  work_record_id uuid references work_records(id) on delete cascade not null,
  storage_path text not null,
  caption text,
  created_at timestamptz default now()
);

-- ── ROW LEVEL SECURITY ──────────────────────────────────────────────────────

alter table profiles enable row level security;
alter table contractor_profiles enable row level security;
alter table properties enable row level security;
alter table property_claims enable row level security;
alter table work_records enable row level security;
alter table work_photos enable row level security;

-- Profiles
create policy "Profiles are viewable by everyone" on profiles for select using (true);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- Contractor profiles
create policy "Contractor profiles viewable by everyone" on contractor_profiles for select using (true);
create policy "Contractors can insert own profile" on contractor_profiles for insert with check (auth.uid() = id);
create policy "Contractors can update own profile" on contractor_profiles for update using (auth.uid() = id);

-- Properties
create policy "Properties viewable by everyone" on properties for select using (true);
create policy "Authenticated users can create properties" on properties for insert with check (auth.role() = 'authenticated');
create policy "Authenticated users can update properties" on properties for update using (auth.role() = 'authenticated');

-- Property claims
create policy "Property claims viewable by everyone" on property_claims for select using (true);
create policy "Users can claim properties" on property_claims for insert with check (auth.uid() = user_id);
create policy "Users can delete own claims" on property_claims for delete using (auth.uid() = user_id);

-- Work records
create policy "Work records viewable by everyone" on work_records for select using (true);
create policy "Authenticated users can insert work records" on work_records for insert with check (auth.role() = 'authenticated');
create policy "Users can update own work records" on work_records for update using (auth.uid() = logged_by);
create policy "Users can delete own work records" on work_records for delete using (auth.uid() = logged_by);

-- Work photos
create policy "Work photos viewable by everyone" on work_photos for select using (true);
create policy "Authenticated users can insert work photos" on work_photos for insert with check (auth.role() = 'authenticated');
