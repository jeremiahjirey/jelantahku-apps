# Aplikasi JelantahKu — Fitur dan Struktur Data

Dec 13, 2026 · @jeremiah

## Peran dan fase

Fase 1 hanya butuh dua peran, mitra warung dan admin, karena penukaran sembako terjadi langsung di warung dan penyetor didaftarkan lewat nomor HP.

| Peran | Platform | Dipakai oleh | Mulai |
| --- | --- | --- | --- |
| Mitra warung | Aplikasi mobile (Expo) | Pemilik atau penjaga warung | Fase 1 |
| Admin | Web dashboard (Next.js) | Tim JelantahKu | Fase 1 |
| Penyetor | Aplikasi mobile (Expo) | Warga dan UMKM | Fase 2 |

- **Fase 1 (pilot, 3–5 warung):** catat setoran, tukar sembako, jeriken bersegel, ambil dan verifikasi, pembayaran ke warung, rekonsiliasi.
- **Fase 2:** akun penyetor (klaim lewat nomor HP), peta warung, riwayat dan saldo, notifikasi.
- **Fase 3:** poin atau penukaran ke e-wallet, payment gateway, portal pembeli, wilayah baru.

## Fitur per peran

Fase 1 mencakup 18 fitur, hampir semuanya di sisi warung dan admin.

### Mitra warung (mobile)

| Fitur | Keterangan | Fase |
| --- | --- | --- |
| Login | Akun dibuatkan admin, masuk dengan nomor HP dan kata sandi | 1 |
| Daftarkan atau cari penyetor | Cari dengan nomor HP, atau buat baru; satu nomor satu penyetor | 1 |
| Catat setoran | Liter dari timbangan, mutu menurut ciri yang terlihat (A, B, C, ditolak), foto minyak di timbangan | 1 |
| Hitung nilai otomatis | Nilai setoran dihitung dari tarif yang berlaku, tanpa input manual | 1 |
| Tukar barang | Pilih sembako dari daftar, nilai dipotong dari nilai setoran; sisa nilai tersimpan jadi saldo penyetor | 1 |
| Batas setoran | Peringatan jika penyetor melewati batas liter per minggu | 1 |
| Jeriken dan segel | Masukkan setoran ke jeriken aktif, tutup dan catat nomor segel | 1 |
| Jadwal ambil | Tanggal ambil berikutnya dan status jeriken | 1 |
| Tagihan ke JelantahKu | Rekap hak warung dan pembayaran yang sudah diterima | 1 |
| Mode tanpa sinyal | Catatan disimpan di HP lalu dikirim saat ada sinyal | 1 |
| Daftar harga | Tarif per mutu dan harga sembako yang berlaku | 1 |

### Admin (web)

| Fitur | Keterangan | Fase |
| --- | --- | --- |
| Kelola warung dan akun mitra | Tambah, nonaktifkan, atur hari ambil | 1 |
| Kelola harga | Tarif per mutu dan produk sembako, berlaku mulai tanggal tertentu | 1 |
| Jadwal dan rute ambil | Pilih warung per tanggal, cetak daftar | 1 |
| Input hasil ambil | Timbangan admin, mutu final, foto, catatan penolakan | 1 |
| Rekonsiliasi | Selisih liter warung versus admin per warung dan per periode | 1 |
| Pembayaran warung | Hitung hak warung dari hasil verifikasi, catat pembayaran | 1 |
| Laporan | Liter terkumpul, tingkat penolakan, biaya ambil per liter, penyetor aktif | 1 |

### Penyetor (mobile, menyusul)

| Fitur | Keterangan | Fase |
| --- | --- | --- |
| Klaim akun | Masuk dengan nomor HP yang sudah didaftarkan warung | 2 |
| Riwayat | Satu linimasa setoran dan penukaran, dengan filter | 2 |
| Saldo | Sisa nilai yang belum ditukar | 2 |
| Peta warung | Warung terdekat, jam, dan daftar harga | 2 |
| Notifikasi | Pengingat dan konfirmasi setoran | 2 |
| Poin atau e-wallet | Tukar saldo ke e-wallet, bila diputuskan | 3 |

## Alur dan status

Satu setoran melewati delapan langkah, dari penyetor datang ke warung sampai warung dibayar.

1. Penyetor datang; warung mencari nomor HP-nya atau mendaftarkannya.
2. Warung memeriksa minyak, menimbang, dan menentukan mutu (A, B, atau C). Minyak berair atau bercampur ditolak dan tidak dicatat sebagai setoran.
3. Aplikasi menghitung nilai setoran (liter × tarif mutu). Warung menyerahkan sembako senilai pilihan penyetor; sisa nilai masuk saldo penyetor.
4. Setoran masuk ke jeriken aktif milik warung.
5. Pada hari ambil atau saat jeriken penuh, warung menutup jeriken dan mencatat nomor segel.
6. Admin mengambil, memeriksa segel, menimbang, menguji mutu, lalu memasukkan hasilnya.
7. Sistem menghitung hak warung (liter diterima × tarif mutu final + biaya jasa per liter) dan menandai selisih yang melewati toleransi.
8. Admin membayar warung (uang atau saldo); pembayaran tercatat di buku besar warung.

| Status setoran | Arti | Diubah oleh |
| --- | --- | --- |
| dicatat | Dicatat di warung, belum masuk jeriken | Warung |
| dalam\_jeriken | Sudah masuk jeriken aktif | Otomatis |
| diambil | Jeriken sudah diambil admin | Admin |
| terverifikasi | Timbangan dan mutu final sudah diinput | Admin |

## Struktur data

Model data berisi 13 tabel; dua di antaranya buku besar tambah-saja yang menjadi dasar semua angka uang dan saldo.

| Tabel | Isi | Kolom kunci |
| --- | --- | --- |
| warungs | Titik setor | nama, alamat, kecamatan, koordinat, hari ambil, aktif |
| profiles | Pengguna yang login (mitra, admin, penyetor) | peran, nomor HP, warung\_id (untuk mitra) |
| depositors | Penyetor, termasuk yang belum punya akun | nomor HP unik, user\_id (terisi saat klaim akun) |
| products | Sembako yang bisa ditukar | nama, satuan, harga, aktif |
| rates | Tarif nilai tukar per mutu per liter | mutu, nilai per liter, berlaku mulai |
| batches | Jeriken bersegel milik warung | warung\_id, nomor segel, status |
| deposits | Satu setoran | penyetor, warung, liter, mutu dari warung, tarif saat itu, nilai, foto, status |
| deposit\_items | Barang yang ditukar dalam satu setoran | produk, jumlah, harga saat itu |
| depositor\_ledger | Saldo nilai penyetor (buku besar) | jumlah (+ setoran, − barang), rujukan setoran |
| pickups | Jadwal ambil | tanggal, status, admin |
| pickup\_lines | Hasil ambil per jeriken | liter warung, liter admin, liter diterima, mutu final, foto |
| warung\_ledger | Hak dan pembayaran warung (buku besar) | jenis, jumlah (+ hak, − bayar/potong), rujukan hasil ambil |
| app\_settings | Aturan yang bisa diubah | batas liter per minggu, toleransi selisih, biaya jasa per liter |

**Relasi utama:**

- Satu warung punya banyak jeriken; satu jeriken berisi banyak setoran.
- Satu setoran milik satu penyetor dan punya banyak baris barang.
- Satu jeriken diambil satu kali dan menghasilkan satu baris hasil ambil.
- Buku besar warung dan penyetor selalu merujuk ke setoran atau hasil ambil yang menyebabkannya.

Tarif dan harga barang **disalin ke setoran saat transaksi**, jadi perubahan harga di kemudian hari tidak mengubah catatan lama.

## Skema SQL (Supabase)

Skema ini untuk Postgres di Supabase dan belum diuji di proyek Supabase nyata, jadi coba dulu di proyek percobaan; aturan keamanan (RLS) dan fungsi server ada di bagian berikutnya.

```sql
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
create view v_rekonsiliasi as
select b.warung_id,
       pl.id as pickup_line_id,
       pl.liters_warung,
       pl.liters_admin,
       pl.liters_admin - pl.liters_warung as selisih_liter
from pickup_lines pl
join batches b on b.id = pl.batch_id
where pl.liters_admin is not null;
```

## Keamanan dan integritas

Angka uang dan saldo hanya boleh ditulis oleh fungsi di server; aplikasi hanya mengirim fakta dari lapangan (liter, mutu, foto, barang).

**Akses per peran (Row Level Security):**

| Tabel | Mitra warung | Admin | Penyetor (fase 2) |
| --- | --- | --- | --- |
| warungs | Baca warung sendiri | Semua | Baca yang aktif |
| profiles | Baca diri sendiri | Semua | Diri sendiri |
| depositors | Cari lewat nomor HP persis, tambah baru; tidak bisa menelusuri semua | Semua | Diri sendiri |
| deposits, deposit\_items | Baca dan tambah milik warungnya, lewat fungsi | Baca semua | Baca milik sendiri |
| depositor\_ledger | Baca untuk penyetor di warungnya | Semua | Baca milik sendiri |
| batches | Baca dan tutup milik warungnya | Semua | Tidak ada |
| pickups, pickup\_lines | Baca hasil milik warungnya | Tulis | Tidak ada |
| warung\_ledger | Baca milik sendiri | Tambah saja | Tidak ada |
| rates, products | Baca | Tulis | Baca |
| app\_settings | Tidak ada | Tulis | Tidak ada |

**Fungsi di server (RPC atau Edge Function):**

- `record_deposit`: membaca tarif dan harga barang dari server, menghitung nilai, lalu menulis setoran, barang, dan buku besar penyetor dalam satu transaksi. Menolak jika melewati batas mingguan.
- `seal_batch`: menutup jeriken dan menyimpan nomor segel.
- `finalize_pickup_line`: dari hasil timbang admin, menghitung hak warung, menandai selisih di atas toleransi, dan menulis buku besar warung.
- `record_payment`: mencatat pembayaran ke warung sebagai entri negatif.

**Buku besar tambah-saja:** `depositor_ledger` dan `warung_ledger` tidak boleh di-update atau di-delete oleh siapa pun lewat aplikasi. Koreksi dibuat sebagai entri `penyesuaian` dengan catatan alasan, supaya jejaknya utuh.

**Pencatatan tanpa sinyal:** aplikasi menyimpan setoran di HP dengan `client_uuid`, lalu mengirimnya saat ada sinyal. Server memakai `client_uuid` untuk mencegah catatan ganda, dan boleh menolak setoran yang melanggar aturan (misalnya melewati batas).

**Penguat anti-kecurangan:**

- Foto minyak di timbangan wajib untuk setiap setoran.
- Jeriken bersegel bernomor; segel dicek saat ambil.
- Pembayaran dihitung dari timbangan admin, bukan klaim warung.
- Selisih liter dilaporkan per warung lewat `v_rekonsiliasi`, dan warung dengan selisih berulang diaudit.

## Keputusan yang masih terbuka

Delapan keputusan ini mengubah isi tabel atau fungsi di atas, jadi sebaiknya diputuskan sebelum aplikasi dibangun.

- [ ] **Siapa menanggung minyak ditolak atau selisih?** Usulan awal: JelantahKu menanggung dengan batas toleransi, diperketat setelah ada data pilot. Mengubah aturan `finalize_pickup_line`.
- [ ] **Stok sembako milik warung atau titipan?** Jika titipan, perlu tabel stok per warung dan biaya jasa per liter.
- [ ] **Biaya jasa warung per liter.** Disimpan di `app_settings`; angkanya belum ada dasarnya.
- [ ] **Saldo penyetor (sisa nilai).** Boleh dibawa ke setoran berikutnya saja, atau bisa diuangkan? Menentukan apakah fase 3 membutuhkan poin dan e-wallet.
- [ ] **Tarif per mutu.** Usulan awal: A Rp4.500, B Rp4.000, C Rp3.500 per liter; perlu dicek dengan penawaran harga pembeli di Semarang.
- [ ] **Batas setoran per penyetor per minggu.** Disimpan di `app_settings`.
- [ ] **Login penyetor (fase 2).** OTP lewat SMS atau WhatsApp butuh penyedia pihak ketiga dan biaya.
- [ ] **UMKM bervolume besar.** Apakah ada pengecualian jemput langsung di atas batas liter tertentu? Jika ya, perlu jenis setoran tambahan di luar warung.
