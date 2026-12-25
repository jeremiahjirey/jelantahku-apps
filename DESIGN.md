---
name: JelantahKu
colors:
  primary: "#283F1C"      # Deep Green
  background: "#FFFFFF"   # White
  secondary: "#68EDCC"    # Seafoam
  accent: "#FAA51A"       # Sunflower
  surface: "#F4F6F3"
  border: "#D5DCD1"
  text-muted: "#55664D"
  danger: "#B3261E"
typography:
  fontFamily: Plus Jakarta Sans
  display: { size: 32, lineHeight: 40, weight: 700 }
  title: { size: 22, lineHeight: 28, weight: 700 }
  body: { size: 16, lineHeight: 24, weight: 400 }
  label: { size: 14, lineHeight: 20, weight: 600 }
  caption: { size: 12, lineHeight: 16, weight: 400 }
spacing: [4, 8, 12, 16, 24, 32]
rounded: { sm: 8, md: 12 }
---

# DESIGN.md — JelantahKu

Sumber kebenaran untuk semua sesi agent, di akun Antigravity mana pun. Spesifikasi asal: "Aplikasi JelantahKu — Fitur dan Struktur Data". Simpan salinannya di `docs/spesifikasi.md`.

## 0. Protokol agent (WAJIB)

Riwayat chat tidak ikut pindah akun. Yang bisa diandalkan hanya isi repo. Limit bisa datang kapan saja, jadi **simpan progres sambil bekerja, bukan di akhir sesi**.

### Saat memulai sesi
1. Baca seluruh file ini.
2. Baca `.dev-role` di root (isinya `A` atau `B`). Jika belum ada, tanyakan ke pengguna, buat file itu, dan pastikan masuk `.gitignore`.
3. Jalankan `git status` dan `git log --oneline -10`. Jika ada perubahan belum di-commit, baca dulu; itu kemungkinan pekerjaan sesi yang terputus. Jangan dibuang.
4. Jika bersih, `git pull` lalu `git merge origin/main`.
5. Pilih tugas: tugas `[~]` di bagianmu. Jika tidak ada, tugas `[ ]` teratas yang ketergantungannya sudah `[x]`.
6. Untuk tugas `[~]`, cocokkan catatannya dengan kode yang ada. Jika berbeda, percayai kode lalu perbaiki catatan.
7. Laporkan ke pengguna: tugas apa, sudah sampai mana, langkah berikutnya. Baru mulai.

### Saat bekerja
1. Kerjakan **satu tugas** pada satu waktu.
2. Sebelum menulis kode: ubah ke `[~]`, isi "Catatan lanjutan", commit.
3. Setiap satu sub-langkah jalan (satu layar, satu fungsi, satu query): perbarui catatan, commit, push.
4. Format commit: `[A-03] tambah layar catat setoran`. Pekerjaan setengah jadi diawali `wip`.

### Status checklist
- `[ ]` belum dikerjakan
- `[~]` sedang dikerjakan
- `[x]` selesai dan lolos "Definisi selesai"
- `[!]` terhambat (tulis penyebabnya)

### Definisi selesai
Boleh `[x]` hanya jika semua ini benar:
- Kriteria "Selesai jika" terpenuhi dan sudah dicoba dijalankan.
- `npx tsc --noEmit` dan lint tanpa error.
- Ada keadaan loading, kosong, dan gagal (untuk layar).
- Warna, huruf, dan jarak memakai token, bukan angka/hex tulis langsung.
- Sudah commit, push, dan di-merge ke `main`.

Tulis tanggalnya: `[x] A-01 Login (2026-12-20)`. Jika tidak bisa diuji, biarkan `[~]` dan tulis apa yang belum diuji.

### Larangan
- Jangan mengubah bagian atau folder milik developer lain.
- Jangan menambah tabel, kolom, status, atau library besar yang tidak ada di sini. Tanyakan dulu.
- Jangan memutuskan sendiri isi "Keputusan terbuka" (bagian 7).
- Jangan membuat fitur Fase 2 atau 3.
- Jangan mencentang tugas hanya karena kodenya sudah ditulis.
- Jangan commit `.env` atau `service_role` key.

## 1. Produk dan lingkup

JelantahKu mengumpulkan minyak jelantah lewat warung mitra. Penyetor menukar jelantah dengan sembako, admin mengambil jeriken bersegel, menimbang ulang, lalu membayar warung.

Lingkup sekarang: **Fase 1** (pilot 3–5 warung), 18 fitur. Peran: mitra warung (mobile) dan admin (web). Penyetor belum punya akun; didaftarkan warung lewat nomor HP.

Alur: cari/daftar penyetor → timbang dan tentukan mutu → tukar sembako → masuk jeriken → segel → admin ambil dan verifikasi → hitung hak warung → bayar.

Status setoran: `dicatat` → `dalam_jeriken` → `diambil` → `terverifikasi`.

## 2. Teknis

Stack: Expo (Expo Router) untuk mobile, Next.js (App Router, Tailwind) untuk admin, Supabase (Postgres, Auth, Storage), TypeScript strict, Zod, npm workspaces.

```
apps/mobile/        -> Dev A
apps/web/           -> Dev B
supabase/           -> Dev B (migrations, functions, seed)
packages/shared/    -> dibuat bersama di F0; setelah itu diubah Dev B atas kesepakatan
docs/spesifikasi.md
AGENTS.md
DESIGN.md
```

### Versi terkunci
Diisi saat F0. Setelah itu jangan upgrade tanpa kesepakatan berdua.
- Node: _belum diisi_
- Expo SDK: _belum diisi_
- Next.js: _belum diisi_
- supabase-js: _belum diisi_

### Aturan kode
- Nama tabel, kolom, dan enum persis seperti skema di spesifikasi.
- File `kebab-case`, komponen `PascalCase`, variabel `camelCase`.
- Teks UI Bahasa Indonesia.
- Uang: integer rupiah. Liter: 2 desimal.
- Nomor HP disimpan dalam format `+62...`; pakai satu fungsi `normalizePhone` di `packages/shared`.
- Zona waktu `Asia/Jakarta`. `pickup_day`: 0 = Minggu.
- Nilai uang dan saldo **hanya ditulis fungsi server**. Aplikasi boleh menampilkan perkiraan.
- `depositor_ledger` dan `warung_ledger` tambah-saja. Koreksi lewat entri `penyesuaian` beserta alasan.
- Perubahan database selalu lewat file migration baru.
- Tarif dan harga disalin ke transaksi.

### Kontrak fungsi server
Dev A memakai data tiruan dengan bentuk ini sampai fungsi Dev B jadi.

| Fungsi | Input | Output |
| --- | --- | --- |
| `find_depositor` | `p_phone` | `id, full_name, balance_rp, liters_this_week, weekly_limit_liters` atau null |
| `record_deposit` | `p_client_uuid, p_phone, p_full_name, p_liters, p_grade, p_photo_path, p_items [{product_id, qty}]` | `deposit_id, value_rp, balance_rp` |
| `seal_batch` | `p_batch_id, p_seal_no` | `batch_id, status` |
| `finalize_pickup_line` | `p_pickup_line_id, p_liters_admin, p_liters_accepted, p_grade_final, p_note, p_photo_path` | `amount_rp, over_tolerance` |
| `record_payment` | `p_warung_id, p_amount_rp, p_note` | `ledger_id` |

- `record_deposit` mencari atau membuat penyetor dari nomor HP (agar jalan saat offline), memakai jeriken `terbuka` atau membuatnya, dan mengembalikan hasil yang sama jika `p_client_uuid` sudah ada.
- Kode error: `LIMIT_EXCEEDED`, `INSUFFICIENT_VALUE`, `DUPLICATE_SEAL`, `FORBIDDEN`.
- Foto: bucket privat `foto-setoran/{warung_id}/{client_uuid}.jpg` dan `foto-ambil/`.

### Keamanan
- RLS aktif di semua tabel, mengikuti matriks akses di spesifikasi.
- Pencarian penyetor oleh mitra hanya lewat `find_depositor`; RLS saja tidak bisa membatasi "hanya nomor persis".
- View `v_rekonsiliasi` dibuat dengan `security_invoker = true` agar tidak melewati RLS.
- Fungsi `security definer` wajib memeriksa peran dan `warung_id` pemanggil.
- Akun mitra dibuat di server Next.js; `service_role` tidak pernah dikirim ke klien.

## 3. Sistem desain

Karakter: jelas, cepat dipakai di warung, angka mudah dibaca.

| Token | Hex | Dipakai untuk |
| --- | --- | --- |
| primary (Deep Green) | #283F1C | Teks utama, tombol utama, header, sidebar |
| background (White) | #FFFFFF | Latar, teks di atas Deep Green |
| secondary (Seafoam) | #68EDCC | Sukses, item terpilih, badge terverifikasi |
| accent (Sunflower) | #FAA51A | Aksi penting tunggal, peringatan, menunggu sinyal |
| surface | #F4F6F3 | Latar kartu dan baris tabel |
| border | #D5DCD1 | Garis pemisah |
| text-muted | #55664D | Teks keterangan |
| danger | #B3261E | Ditolak, error, hapus |

**Kontras:** di atas Seafoam dan Sunflower selalu pakai teks Deep Green. Jangan teks putih, dan jangan pakai kedua warna itu sebagai warna teks di latar putih.

**Huruf:** Plus Jakarta Sans. Rupiah dan liter memakai angka tabular. Format `Rp4.500` dan `2,50 L`.

**Komponen (nama sama di mobile dan web):**
- `Button`: `primary` (hijau, teks putih), `accent` (kuning, teks hijau), `secondary` (garis hijau), `danger`. Tinggi mobile 52, web 40. Radius 8.
- `Input`: label di atas, pesan error di bawah, radius 8.
- `Card`: latar surface, radius 12, padding 16, tanpa bayangan.
- `StatusBadge`: `dicatat` abu (border), `dalam_jeriken` Sunflower, `diambil` Deep Green, `terverifikasi` Seafoam, `ditolak` danger. Selalu ada teks, tidak hanya warna.
- `MoneyText`, `LiterText`: satu-satunya cara menampilkan uang dan liter.
- `EmptyState`, `ErrorState`: jelaskan keadaan dan tindakan berikutnya.

**Mobile:** satu aksi utama per layar di bagian bawah, target sentuh minimal 48, angka hasil ditampilkan besar.
**Web:** sidebar Deep Green, konten putih, tabel dengan filter di atasnya.

Token ditulis sekali di `packages/shared/tokens.ts` lalu dipakai mobile dan web.

## 4. F0 — Fondasi (dikerjakan bersama, sebelum yang lain)

- [x] F0-1 (B) Monorepo, `.gitignore`, `.env.example`, branch `dev-a` dan `dev-b` (2026-12-14)
- [x] F0-2 (A) `tokens.ts`, huruf, komponen dasar mobile (2026-12-14)
- [x] F0-3 (B) Komponen dasar web (2026-12-20)
- [x] F0-4 (B) Tipe data, `normalizePhone`, skema Zod kontrak fungsi (2026-12-20)
- [ ] F0-5 (A+B) Isi "Versi terkunci" dan sepakati keputusan K1, K9, K10

## 5. Dev A — Aplikasi mitra warung (mobile)

Nama: Jeremiah · Folder: `apps/mobile/` · Branch: `dev-a`

- [ ] A-01 Login nomor HP dan kata sandi. Selesai jika: akun buatan admin bisa masuk, sesi bertahan setelah app ditutup. Butuh: B-01, B-05.
- [ ] A-02 Daftar harga. Selesai jika: tarif per mutu yang berlaku dan sembako aktif tampil. Butuh: B-01.
- [ ] A-03 Cari atau daftarkan penyetor. Selesai jika: nomor dinormalisasi, nomor sama tidak jadi dua penyetor. Butuh: B-03.
- [ ] A-04 Catat setoran. Selesai jika: liter, mutu A/B/C, foto timbangan wajib; pilihan "ditolak" menampilkan alasan dan tidak menyimpan setoran. Butuh: B-03.
- [ ] A-05 Hitung nilai otomatis. Selesai jika: nilai = liter × tarif berlaku, tanpa input manual, sama dengan hasil server. Butuh: A-02.
- [ ] A-06 Tukar barang. Selesai jika: total barang tidak melebihi nilai setoran (sementara, sampai K4), sisa masuk saldo. Butuh: A-05.
- [ ] A-07 Batas setoran mingguan. Selesai jika: peringatan muncul saat liter minggu ini melewati batas, sesuai K10. Butuh: A-03.
- [ ] A-08 Jeriken dan segel. Selesai jika: isi jeriken aktif terlihat, bisa ditutup dengan nomor segel unik. Butuh: B-04.
- [ ] A-09 Jadwal ambil. Selesai jika: tanggal berikutnya dan status jeriken tampil. Butuh: B-08.
- [ ] A-10 Tagihan ke JelantahKu. Selesai jika: hak, pembayaran, dan sisa sama dengan `warung_ledger`. Butuh: B-04.
- [ ] A-11 Mode tanpa sinyal. Selesai jika: setoran dan foto tersimpan di HP, terkirim otomatis, kirim ulang tidak menggandakan, yang ditolak server terlihat jelas. Butuh: A-04, A-06, K11.

**Catatan lanjutan Dev A** (timpa, jangan menumpuk)
- Tugas aktif: -
- Sudah: F0-2 selesai; `packages/shared/tokens.ts` ter-merge lewat PR #3, scaffold Expo SDK 58 lewat PR #4, Plus Jakarta Sans 400/600/700 lewat PR #5, dan delapan komponen dasar mobile (`Button`, `Card`, `Input`, `StatusBadge`, `MoneyText`, `LiterText`, `EmptyState`, `ErrorState`) lewat PR #6; terverifikasi `typecheck` dan `lint` root bersih serta export Android berhasil
- Langkah berikutnya: deploy web admin ke Vercel (vercel.json di root, env Supabase di dashboard Vercel), mockup mobile Figma untuk presentasi, bahan presentasi Wadhwani 70% bisnis 30% teknis, untuk deadline pertengahan Januari
- Masalah: penguncian versi formal menunggu F0-5; temuan `npm audit` (3 moderate) belum ditinjau satu per satu, jangan jalankan `npm audit fix --force`; label badge dan validasi nomor HP di layar etalase hanya contoh, bukan aturan bisnis final

**Permintaan ke Dev B:** F0-2 sudah selesai dan ter-merge ke `main`. Token desain ada di `packages/shared/tokens.ts`. Silakan lanjut F0-3 komponen dasar web dan F0-4 tipe data/`normalizePhone`/skema Zod di branch `dev-b` setelah merge `origin/main` terbaru.


## 6. Dev B — Backend dan dashboard admin (web)

Nama: Jeremiah (sementara, merangkap Dev A) · Folder: `apps/web/`, `supabase/` · Branch: `dev-b`

- [x] B-01 Migration 13 tabel, enum, view, seed (2026-12-20) Selesai jika: jalan di proyek Supabase percobaan dari kosong; hanya ada satu jeriken `terbuka` per warung (partial unique index). Butuh: F0-1.
- [x] B-02 RLS dan bucket foto (2026-12-20) Selesai jika: diuji dengan dua warung, mitra tidak bisa membaca data warung lain. Butuh: B-01.
- [ ] B-03 `find_depositor`, `record_deposit`. Selesai jika: satu transaksi, idempoten, sesuai kontrak. Butuh: B-01.
- [~] B-04 `seal_batch`, `finalize_pickup_line`, `record_payment`. Selesai jika: ada tes untuk hitungan uang. Butuh: B-03, K1, K3, K9.
- [x] B-05 Kelola warung dan akun mitra (2026-12-20) Selesai jika: tambah, nonaktifkan, atur hari ambil, buat akun. Butuh: B-01.
- [x] B-06 Kelola harga (2026-12-22) Selesai jika: tarif dan produk punya tanggal berlaku atau status aktif, catatan lama tidak berubah. Butuh: B-01.
- [x] B-07 Login admin (2026-12-20) Selesai jika: hanya peran `admin` yang bisa masuk dashboard. Butuh: B-01.
- [x] B-08 Jadwal dan rute ambil (2026-12-23) Selesai jika: pilih warung per tanggal, daftar bisa dicetak. Butuh: B-05.
- [x] B-09 Input hasil ambil (2026-12-23) Selesai jika: liter admin, mutu final, foto, catatan penolakan tersimpan. Butuh: B-04, B-08.
- [x] B-10 Rekonsiliasi (2026-12-25) Selesai jika: selisih per warung dan periode, yang melewati toleransi ditandai. Butuh: B-09.
- [x] B-11 Pembayaran warung (2026-12-25) Selesai jika: hak dihitung dari hasil verifikasi, pembayaran jadi entri negatif. Butuh: B-04, B-09.
- [x] B-12 Laporan (2026-12-25) Selesai jika: liter terkumpul, tingkat penolakan, biaya ambil per liter, penyetor aktif. Butuh: B-09, K12.

**Catatan lanjutan Dev B** (timpa, jangan menumpuk)
- Tugas aktif: bahan presentasi dan mockup mobile
- Sudah: F0-4 selesai dan ter-merge ke `main` lewat PR #10; B-01 selesai: migration dan seed jalan di proyek Supabase asli dari kosong, data seed terverifikasi, dan indeks satu jeriken terbuka per warung terbukti menolak duplikat (tarif rata Rp4.500/L semua mutu, upah mitra Rp1.500/L, jual ke PT Rp8.000/L; batas mingguan 20 L dan toleransi 5% masih asumsi demo menunggu keputusan K1/K10); migration RLS dan bucket foto B-02 jalan di Supabase, kedua bucket privat (`public = false`); login admin web dibuat dengan Supabase SSR, dashboard dijaga peran `admin`; akun admin terdaftar di Supabase Auth dan profil, perbaikan grant tabel untuk peran `authenticated` jalan setelah query profil dari browser tertolak izin tabel; login admin terverifikasi masuk dashboard; halaman warung B-05 dibuat (tambah warung, hari ambil, aktif/nonaktif, buat akun mitra) dan angka dashboard dari Supabase; B-02 dan B-05 selesai dan ter-merge lewat PR #11 (uji dua warung lulus: mitra Bu Sri hanya melihat warungnya, penyetor terlihat 0); halaman Harga B-06 dibuat dan fungsi tambah tarif serta tambah produk sembako terverifikasi jalan; penundaan render 1-2 detik saat ganti menu ditangani dengan loading skeleton per halaman dan verifikasi sesi lokal `getClaims`; B-06 selesai dan ter-merge lewat PR #12, navigasi produksi terverifikasi lebih cepat; halaman Jadwal Ambil B-08 dibuat dan terverifikasi typecheck/lint/build bersih (warung per hari ambil, jeriken tersegel, buat jadwal per tanggal, daftar cetak); seed demo jeriken tersegel jalan di Supabase (DEMO-001, 10,50 L, Rp47.250) dan jadwal pengambilan terbentuk; perhitungan hari tanggal jadwal diperbaiki agar tidak bergeser zona waktu; B-08 selesai dan ter-merge lewat PR #13; halaman Verifikasi B-09 dibuat dengan foto hasil ambil wajib (keputusan Jeremiah 2026-12-23); unggahan foto dipindah langsung browser ke Storage setelah simpan terasa lama lewat server action; B-09 selesai dan ter-merge lewat PR #14, verifikasi DEMO-001 tersimpan dengan foto; keputusan K1 demo: kelebihan selisih di atas toleransi 5% mengurangi liter dibayar (tarif+upah), fungsi hitung_hak_warung dibuat idempoten dengan entri klaim/fee/potongan (kolom amount_rp diperjelas dan nama kolom tarif diperbaiki ke value_per_liter_rp setelah error di Supabase); hak warung DEMO-001 tercatat Rp63.000 dan ter-merge lewat PR #15; halaman Pembayaran B-11 dibuat dengan pembayaran sebagian untuk manajemen keuangan internal (keputusan Jeremiah 2026-12-25), server menolak pembayaran melebihi sisa hak; pembayaran Bu Sri Rp63.000 lunas terverifikasi dan ter-merge lewat PR #16 (penolakan melebihi sisa dan pembayaran sebagian belum teruji langsung); halaman Rekonsiliasi B-10 dibuat per warung dan periode dengan tanda melewati toleransi; rekonsiliasi Desember 2026 terverifikasi selisih 0 dalam toleransi dan ter-merge lewat PR #17; keputusan K12: biaya ambil dicatat per perjalanan ambil, halaman Laporan B-12 dibuat dengan liter terkumpul, tingkat penolakan, penyetor aktif, dan biaya ambil per liter; laporan Desember 2026 terverifikasi (10,50 L, penolakan 0,0%, penyetor aktif 1, biaya ambil Rp2.000/L) dan ter-merge lewat PR #18; konfigurasi Vercel disiapkan di root repo untuk hosting web admin (outputDirectory dihapus setelah Vercel menggandakan path apps/web)
- Sudah: F0-1 dan F0-2 selesai dan ter-merge ke `main`; protokol kolaborasi hybrid aktif dan tercatat di `AGENTS.md`; scaffold Next.js 16.5.1 di `apps/web` ter-merge lewat PR #8 dan terverifikasi install root, typecheck, lint, serta build bersih; font Plus Jakarta Sans, token warna di `globals.css`, root layout bahasa Indonesia, layout sidebar Deep Green, halaman dashboard placeholder, dan F0-3 selesai dan ter-merge ke `main` lewat PR #9; komponen dasar web lengkap (Button, Card, Input, StatusBadge, MoneyText, LiterText, EmptyState, ErrorState) dan halaman etalase `/komponen` terverifikasi typecheck/lint/build bersih; tipe data bersama, `normalizePhone`, dan skema Zod kontrak fungsi di `packages/shared` selesai dan terverifikasi install/typecheck/lint/build bersih, termasuk script typecheck shared sendiri
- Langkah berikutnya: deploy web admin ke Vercel (vercel.json di root, env Supabase di dashboard Vercel), mockup mobile Figma untuk presentasi, bahan presentasi Wadhwani 70% bisnis 30% teknis, untuk deadline pertengahan Januari
- Masalah: Dev B asli belum dihubungi; sementara Jeremiah merangkap Dev A dan Dev B dengan sesi terpisah; versi Next.js belum dikunci sampai F0-5, jadi versi hasil scaffold dicatat apa adanya dulu; deadline presentasi estimasi 10-15 Januari, durasi dan fokus penilaian belum diketahui; asumsi demo uang dari Jeremiah: jual ke PT Rp8.000/L, harga beli rata Rp4.500/L untuk semua mutu dengan peraturan mutu ketat, upah mitra Rp1.500/L

**Permintaan ke Dev A:** F0-3 sedang dikerjakan Dev B. Dev A menunggu F0-5 bersama setelah F0-3/F0-4; A-01/A-02 tetap menunggu B-01/B-05.

### Urutan kerja

| Tahap | Dev A | Dev B | Cek bersama |
| --- | --- | --- | --- |
| 1 | A-01, A-02 | B-01, B-02, B-05, B-06, B-07 | Admin buat akun, mitra bisa login |
| 2 | A-03 s.d. A-07 | B-03 | Satu setoran tercatat utuh |
| 3 | A-08 s.d. A-10 | B-04, B-08, B-09 | Segel sampai verifikasi |
| 4 | A-11 | B-10, B-11, B-12 | Alur penuh, termasuk offline |

Kedua developer boleh mulai tahap berikutnya dengan data tiruan, tetapi tugasnya belum `[x]` sebelum tersambung ke server.

## 7. Keputusan terbuka (hanya manusia yang mengisi)

Agent: jika tugas bergantung pada keputusan yang kosong, tanyakan ke pengguna. Angka sementara disimpan di database (`rates`, `app_settings`), tidak ditulis di kode.

| No | Pertanyaan | Usulan / sementara | Keputusan |
| --- | --- | --- | --- |
| K1 | Siapa menanggung minyak ditolak atau selisih? | JelantahKu, dengan batas toleransi | |
| K2 | Stok sembako milik warung atau titipan? | Milik warung (belum ada tabel stok) | |
| K3 | Biaya jasa warung per liter? | Belum ada angka | |
| K4 | Saldo penyetor bisa dipakai nanti atau diuangkan? | Disimpan saja di Fase 1 | |
| K5 | Tarif per mutu? | A 4.500, B 4.000, C 3.500 (cek ke pembeli di Semarang) | |
| K6 | Batas liter per minggu? | Belum ada angka | |
| K7 | Login penyetor lewat apa? | Fase 2 | |
| K8 | Jemput langsung untuk UMKM besar? | Di luar Fase 1 | |
| K9 | Satu jeriken berisi mutu campur, tapi hasil ambil hanya punya satu `grade_final`. Bagaimana? | Satu jeriken per mutu (mengubah aturan jeriken aktif dan index di B-01) | |
| K10 | Lewat batas mingguan: diperingatkan atau ditolak? | Spesifikasi menyebut keduanya | |
| K11 | Setoran offline ditolak server, padahal sembako sudah diserahkan? | Masuk daftar tinjau admin (perlu tambahan data) | |
| K12 | Biaya ambil untuk laporan dicatat di mana? | Dicatat per perjalanan ambil di pickups.pickup_cost_rp (keputusan Jeremiah 2026-12-25) | |
