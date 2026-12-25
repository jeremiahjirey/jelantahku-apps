-- K12 (keputusan Jeremiah 2026-12-25): biaya ambil dicatat per
-- perjalanan ambil. Biaya ambil per liter di laporan = total biaya
-- perjalanan pada periode dibagi liter diterima periode itu.
alter table pickups
  add column if not exists pickup_cost_rp integer
  check (pickup_cost_rp is null or pickup_cost_rp >= 0);
