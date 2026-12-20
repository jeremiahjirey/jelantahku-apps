-- JelantahKu B-01: skema awal 13 tabel, enum, view rekonsiliasi.
-- Sumber: docs/spesifikasi.md. Jalankan sekali di proyek Supabase kosong
-- lewat SQL Editor, lalu jalankan supabase/seed.sql.
-- RLS diaktifkan di semua tabel (tolak akses bawaan); policy dibuat di B-02.

create extension if not exists pgcrypto;

create type user_role as enum ('penyetor', 'mitra', 'admin');
create type grade_mutu as enum ('A', 'B', 'C', 'ditolak');
create type deposit_status as enum ('dicatat', 'dalam_jeriken', 'diambil', 'terverifikasi');
create type batch_status as enum ('terbuka', 'tersegel', 'diambil');
create type ledger_type as enum ('klaim_setoran', 'fee_jasa', 'potongan_selisih', 'pembayaran', 'penyesuaian');

create table warungs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  kecamatan text,
  lat numeric(9,6),
  lng numeric(9,6),
  pickup_day smallint check (pickup_day between 0 and 6),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null,
  phone text unique,
  role user_role not null,
  warung_id uuid references warungs(id),   -- terisi untuk peran mitra
  created_at timestamptz not null default now()
);

create table depositors (
  id uuid primary key default gen_random_uuid(),
  phone text not null unique,
  full_name text,
  user_id uuid unique references auth.users,  -- terisi saat akun diklaim (fase 2)
  created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  unit text not null,
  price_rp integer not null check (price_rp >= 0),
  is_active boolean not null default true
);

create table rates (
  id uuid primary key default gen_random_uuid(),
  grade grade_mutu not null,
  value_per_liter_rp integer not null check (value_per_liter_rp >= 0),
  effective_from date not null,
  created_by uuid references profiles(id),
  unique (grade, effective_from)
);

create table batches (
  id uuid primary key default gen_random_uuid(),
  warung_id uuid not null references warungs(id),
  seal_no text unique,
  status batch_status not null default 'terbuka',
  opened_at timestamptz not null default now(),
  sealed_at timestamptz
);

create table deposits (
  id uuid primary key default gen_random_uuid(),
  client_uuid uuid not null unique,          -- mencegah ganda saat sinkron offline
  warung_id uuid not null references warungs(id),
  depositor_id uuid not null references depositors(id),
  batch_id uuid references batches(id),
  liters numeric(6,2) not null check (liters > 0),
  grade_warung grade_mutu not null check (grade_warung <> 'ditolak'),
  rate_per_liter_rp integer not null,        -- salinan tarif saat transaksi
  value_rp integer not null,                 -- liter x tarif, dihitung server
  photo_path text,
  status deposit_status not null default 'dicatat',
  recorded_by uuid not null references profiles(id),
  recorded_at timestamptz not null default now()
);

create table deposit_items (
  id uuid primary key default gen_random_uuid(),
  deposit_id uuid not null references deposits(id) on delete cascade,
  product_id uuid not null references products(id),
  qty integer not null check (qty > 0),
  unit_price_rp integer not null,            -- salinan harga saat transaksi
  subtotal_rp integer generated always as (qty * unit_price_rp) stored
);

create table depositor_ledger (
  id bigint generated always as identity primary key,
  depositor_id uuid not null references depositors(id),
  deposit_id uuid references deposits(id),
  amount_rp integer not null,                -- + nilai setoran, - barang yang diambil
  note text,
  created_at timestamptz not null default now()
);

create table pickups (
  id uuid primary key default gen_random_uuid(),
  scheduled_on date not null,
  status text not null default 'terjadwal'
    check (status in ('terjadwal', 'berjalan', 'selesai')),
  admin_id uuid references profiles(id)
);

create table pickup_lines (
  id uuid primary key default gen_random_uuid(),
  pickup_id uuid not null references pickups(id) on delete cascade,
  batch_id uuid not null unique references batches(id),
  liters_warung numeric(7,2) not null,       -- jumlah setoran di jeriken
  liters_admin numeric(7,2),                 -- hasil timbang admin
  liters_accepted numeric(7,2),              -- yang lolos mutu
  grade_final grade_mutu,
  note text,
  photo_path text,
  verified_at timestamptz
);

create table warung_ledger (
  id bigint generated always as identity primary key,
  warung_id uuid not null references warungs(id),
  type ledger_type not null,
  amount_rp integer not null,                -- + hak warung, - dibayar atau dipotong
  pickup_line_id uuid references pickup_lines(id),
  note text,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table app_settings (
  key text primary key,                      -- weekly_limit_liters, tolerance_pct, fee_per_liter_rp
  value numeric not null
);

-- Rekonsiliasi: selisih liter warung vs timbangan admin
create view v_rekonsiliasi with (security_invoker = true) as
select b.warung_id,
       pl.id as pickup_line_id,
       pl.liters_warung,
       pl.liters_admin,
       pl.liters_admin - pl.liters_warung as selisih_liter
from pickup_lines pl
join batches b on b.id = pl.batch_id
where pl.liters_admin is not null;

-- Hanya satu jeriken terbuka per warung.
create unique index batches_satu_terbuka_per_warung
  on batches (warung_id)
  where status = 'terbuka';

-- Indeks kunci asing dan pencarian yang sering dipakai.
create index profiles_warung_id_idx on profiles (warung_id);
create index deposits_warung_id_idx on deposits (warung_id);
create index deposits_depositor_id_idx on deposits (depositor_id);
create index deposits_batch_id_idx on deposits (batch_id);
create index deposit_items_deposit_id_idx on deposit_items (deposit_id);
create index depositor_ledger_depositor_id_idx on depositor_ledger (depositor_id);
create index pickup_lines_pickup_id_idx on pickup_lines (pickup_id);
create index warung_ledger_warung_id_idx on warung_ledger (warung_id);
create index rates_grade_effective_idx on rates (grade, effective_from desc);

-- RLS aktif di semua tabel; tanpa policy, anon/authenticated tidak bisa
-- membaca atau menulis lewat API. Policy per peran dibuat di B-02.
alter table warungs enable row level security;
alter table profiles enable row level security;
alter table depositors enable row level security;
alter table products enable row level security;
alter table rates enable row level security;
alter table batches enable row level security;
alter table deposits enable row level security;
alter table deposit_items enable row level security;
alter table depositor_ledger enable row level security;
alter table pickups enable row level security;
alter table pickup_lines enable row level security;
alter table warung_ledger enable row level security;
alter table app_settings enable row level security;
