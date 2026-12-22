-- JelantahKu seed DEMO presentasi: satu jeriken tersegel di Warung Bu Sri.
-- Ini data contoh untuk mendemokan alur jadwal -> verifikasi -> hak warung
-- -> pembayaran, BUKAN data operasional. Jalankan sekali di SQL Editor
-- setelah B-01/B-02/B-05. Aman dijalankan ulang: berhenti bila segel
-- DEMO-001 sudah ada.
-- Tarif rata demo Rp4.500/L: setoran 6,50 L = Rp29.250 dan 4,00 L = Rp18.000,
-- total jeriken 10,50 L senilai Rp47.250. Penyetor menukar gula pasir
-- Rp17.000, sisa saldo penyetor Rp30.250.

do $$
declare
  v_warung_id uuid;
  v_mitra_id uuid;
  v_depositor_id uuid;
  v_batch_id uuid;
  v_deposit1_id uuid;
  v_deposit2_id uuid;
  v_gula_id uuid;
begin
  if exists (select 1 from batches where seal_no = 'DEMO-001') then
    raise notice 'Seed demo sudah ada, dilewati.';
    return;
  end if;

  select id into v_warung_id from warungs where name = 'Warung Bu Sri';
  if v_warung_id is null then
    raise exception 'Warung Bu Sri belum ada. Buat dulu lewat menu Warung.';
  end if;

  select id into v_mitra_id
  from profiles
  where role = 'mitra' and warung_id = v_warung_id
  limit 1;
  if v_mitra_id is null then
    raise exception 'Akun mitra Warung Bu Sri belum ada. Buat dulu lewat menu Warung.';
  end if;

  insert into depositors (phone, full_name, created_by)
  values ('+6281234567890', 'Ibu Demo Penyetor', v_mitra_id)
  on conflict (phone) do update set full_name = excluded.full_name
  returning id into v_depositor_id;

  insert into batches (warung_id, seal_no, status, sealed_at)
  values (v_warung_id, 'DEMO-001', 'tersegel', now())
  returning id into v_batch_id;

  insert into deposits (
    client_uuid, warung_id, depositor_id, batch_id, liters,
    grade_warung, rate_per_liter_rp, value_rp, status, recorded_by
  ) values (
    gen_random_uuid(), v_warung_id, v_depositor_id, v_batch_id, 6.50,
    'A', 4500, 29250, 'dalam_jeriken', v_mitra_id
  ) returning id into v_deposit1_id;

  insert into deposits (
    client_uuid, warung_id, depositor_id, batch_id, liters,
    grade_warung, rate_per_liter_rp, value_rp, status, recorded_by
  ) values (
    gen_random_uuid(), v_warung_id, v_depositor_id, v_batch_id, 4.00,
    'B', 4500, 18000, 'dalam_jeriken', v_mitra_id
  ) returning id into v_deposit2_id;

  insert into depositor_ledger (depositor_id, deposit_id, amount_rp, note) values
    (v_depositor_id, v_deposit1_id, 29250, 'Setoran demo 6,50 L mutu A'),
    (v_depositor_id, v_deposit2_id, 18000, 'Setoran demo 4,00 L mutu B');

  select id into v_gula_id from products where name = 'Gula pasir' limit 1;
  if v_gula_id is not null then
    insert into deposit_items (deposit_id, product_id, qty, unit_price_rp)
    values (v_deposit1_id, v_gula_id, 1, 17000);
    insert into depositor_ledger (depositor_id, deposit_id, amount_rp, note)
    values (v_depositor_id, v_deposit1_id, -17000, 'Tukar gula pasir demo');
  end if;

  raise notice 'Seed demo selesai: jeriken DEMO-001 tersegel 10,50 L di Warung Bu Sri.';
end $$;

select w.name as warung, b.seal_no, b.status,
       sum(d.liters) as total_liter, sum(d.value_rp) as total_nilai_rp
from batches b
join warungs w on w.id = b.warung_id
join deposits d on d.batch_id = b.id
where b.seal_no = 'DEMO-001'
group by w.name, b.seal_no, b.status;
