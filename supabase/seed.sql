-- JelantahKu seed awal B-01. Jalankan setelah migration skema awal.
-- Angka uang adalah asumsi demo presentasi dari Jeremiah (2026-12-20):
-- beli rata Rp4.500/L semua mutu dengan peraturan mutu ketat,
-- upah mitra Rp1.500/L, jual ke PT Rp8.000/L.
-- Batas mingguan dan toleransi masih asumsi demo (keputusan K1/K10 terbuka).

insert into rates (grade, value_per_liter_rp, effective_from) values
  ('A', 4500, date '2026-12-20'),
  ('B', 4500, date '2026-12-20'),
  ('C', 4500, date '2026-12-20')
on conflict (grade, effective_from) do nothing;

insert into app_settings (key, value) values
  ('fee_per_liter_rp', 1500),
  ('sell_price_per_liter_rp', 8000),
  ('weekly_limit_liters', 20),
  ('tolerance_pct', 5)
on conflict (key) do nothing;

-- Produk sembako contoh untuk demo; harga contoh, bisa diubah admin (B-06).
insert into products (name, unit, price_rp) values
  ('Beras', 'kg', 15000),
  ('Minyak goreng', 'liter', 18000),
  ('Gula pasir', 'kg', 17000),
  ('Telur ayam', 'kg', 28000);
