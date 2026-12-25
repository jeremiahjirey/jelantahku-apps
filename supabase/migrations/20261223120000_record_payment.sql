-- B-11 (bagian B-04): bayar hak warung sebagai entri ledger negatif.
-- Kontrak F0-4: record_payment(p_warung_id, p_amount_rp, p_note)
--   -> ledger_id.
-- Saldo warung = jumlah seluruh warung_ledger warung itu
-- (klaim_setoran + fee_jasa - potongan_selisih - pembayaran).
-- Pembayaran tidak boleh melebihi saldo; saldo nol/negatif tidak
-- bisa dibayar. Ledger append-only: koreksi lewat penyesuaian,
-- bukan mengubah/menghapus entri pembayaran.

create or replace function public.record_payment(
  p_warung_id uuid,
  p_amount_rp integer,
  p_note text default null
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_saldo integer;
  v_ledger_id bigint;
begin
  if not public.is_admin() then
    raise exception 'FORBIDDEN: hanya admin yang membayar warung';
  end if;
  if p_amount_rp is null or p_amount_rp <= 0 then
    raise exception 'Jumlah pembayaran harus lebih dari 0';
  end if;

  -- Kunci baris warung supaya dua pembayaran bersamaan tidak
  -- sama-sama lolos melewati saldo.
  perform 1 from warungs w where w.id = p_warung_id for update;
  if not found then
    raise exception 'Warung tidak ditemukan';
  end if;

  select coalesce(sum(wl.amount_rp), 0)::integer into v_saldo
  from warung_ledger wl
  where wl.warung_id = p_warung_id;

  if v_saldo <= 0 then
    raise exception 'Warung ini tidak punya hak yang menunggu pembayaran';
  end if;
  if p_amount_rp > v_saldo then
    raise exception
      'Pembayaran % melebihi sisa hak warung %', p_amount_rp, v_saldo;
  end if;

  insert into warung_ledger (warung_id, type, amount_rp, note, created_by)
  values (
    p_warung_id,
    'pembayaran',
    -p_amount_rp,
    nullif(btrim(coalesce(p_note, '')), ''),
    auth.uid()
  )
  returning id into v_ledger_id;

  return v_ledger_id;
end;
$$;

grant execute on function public.record_payment(uuid, integer, text)
  to authenticated;
