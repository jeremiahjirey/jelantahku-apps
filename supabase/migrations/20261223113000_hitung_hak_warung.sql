-- B-04 (sebagian): hitung hak warung dari baris ambil terverifikasi.
-- Rumus keputusan Jeremiah 2026-12-23 (K1 demo):
--   selisih = liter catatan warung - liter timbangan admin
--   toleransi = tolerance_pct% dari liter catatan warung
--   kelebihan selisih mengurangi liter dibayar (tarif + upah sekaligus)
-- Dibukukan transparan: klaim_setoran + fee_jasa - potongan_selisih.
-- Idempoten: baris yang sudah punya entri klaim tidak dihitung ulang.

create or replace function public.hitung_hak_warung(p_pickup_line_id uuid)
returns table (amount_rp integer, over_tolerance boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_line pickup_lines%rowtype;
  v_warung_id uuid;
  v_rate integer;
  v_fee numeric;
  v_tolerance_pct numeric;
  v_klaim integer;
  v_fee_rp integer;
  v_kelebihan numeric;
  v_potongan integer;
  v_existing integer;
begin
  if not public.is_admin() then
    raise exception 'FORBIDDEN: hanya admin yang menghitung hak warung';
  end if;

  select pl.* into v_line
  from pickup_lines pl
  where pl.id = p_pickup_line_id
  for update;
  if not found then
    raise exception 'Baris ambil tidak ditemukan';
  end if;
  if v_line.verified_at is null then
    raise exception 'Jeriken belum terverifikasi';
  end if;

  select b.warung_id into v_warung_id from batches b where b.id = v_line.batch_id;

  -- Idempoten: sudah pernah dihitung, kembalikan total yang ada.
  select coalesce(sum(wl.amount_rp), 0)::integer into v_existing
  from warung_ledger wl
  where wl.pickup_line_id = p_pickup_line_id
    and wl.type in ('klaim_setoran', 'fee_jasa', 'potongan_selisih');
  if exists (
    select 1 from warung_ledger wl
    where wl.pickup_line_id = p_pickup_line_id and wl.type = 'klaim_setoran'
  ) then
    return query select v_existing,
      exists (select 1 from warung_ledger wl
              where wl.pickup_line_id = p_pickup_line_id
                and wl.type = 'potongan_selisih');
    return;
  end if;

  if v_line.grade_final = 'ditolak' or coalesce(v_line.liters_accepted, 0) = 0 then
    return query select 0, false;
    return;
  end if;

  select value_per_liter_rp into v_rate
  from rates
  where grade = v_line.grade_final
    and effective_from <= (v_line.verified_at at time zone 'Asia/Jakarta')::date
  order by effective_from desc
  limit 1;
  if v_rate is null then
    raise exception 'Tarif mutu % belum diatur', v_line.grade_final;
  end if;

  select value into v_fee from app_settings where key = 'fee_per_liter_rp';
  select value into v_tolerance_pct from app_settings where key = 'tolerance_pct';
  v_fee := coalesce(v_fee, 0);
  v_tolerance_pct := coalesce(v_tolerance_pct, 5);

  v_klaim := round(v_line.liters_accepted * v_rate)::integer;
  v_fee_rp := round(v_line.liters_accepted * v_fee)::integer;
  v_kelebihan := greatest(
    0,
    v_line.liters_warung - coalesce(v_line.liters_admin, v_line.liters_warung)
      - v_line.liters_warung * v_tolerance_pct / 100
  );
  v_potongan := least(
    v_klaim + v_fee_rp,
    round(v_kelebihan * (v_rate + v_fee))::integer
  );

  insert into warung_ledger (warung_id, type, amount_rp, pickup_line_id, note, created_by)
  values
    (v_warung_id, 'klaim_setoran', v_klaim, p_pickup_line_id,
     'Liter diterima x tarif mutu ' || v_line.grade_final, auth.uid()),
    (v_warung_id, 'fee_jasa', v_fee_rp, p_pickup_line_id,
     'Upah mitra per liter diterima', auth.uid());
  if v_potongan > 0 then
    insert into warung_ledger (warung_id, type, amount_rp, pickup_line_id, note, created_by)
    values (v_warung_id, 'potongan_selisih', -v_potongan, p_pickup_line_id,
      'Kelebihan selisih di atas toleransi ' || v_tolerance_pct || '%',
      auth.uid());
  end if;

  -- Setoran di jeriken ini selesai terverifikasi.
  update deposits set status = 'terverifikasi'
  where batch_id = v_line.batch_id and status = 'diambil';

  return query select (v_klaim + v_fee_rp - v_potongan), (v_potongan > 0);
end;
$$;

grant execute on function public.hitung_hak_warung(uuid) to authenticated;
