-- JelantahKu B-02: policy RLS dan bucket foto privat.
-- Prinsip: admin akses penuh; mitra hanya membaca data warungnya sendiri;
-- penyetor tidak dibaca langsung oleh mitra (hanya lewat find_depositor);
-- penulisan uang/saldo hanya lewat fungsi server (B-03/B-04), bukan policy.
-- Jalankan setelah migration skema awal B-01.

-- Fungsi bantu membaca profil pemanggil tanpa memicu RLS berputar.
create or replace function public.current_profile_role()
returns user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from profiles where id = auth.uid()
$$;

create or replace function public.current_warung_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select warung_id from profiles where id = auth.uid()
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_profile_role() = 'admin', false)
$$;

-- profiles: lihat profil sendiri atau semua bila admin; tulis hanya admin.
create policy profiles_select on profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy profiles_write_admin on profiles
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- warungs: admin penuh; mitra membaca warungnya sendiri.
create policy warungs_select on warungs
  for select to authenticated
  using (public.is_admin() or id = public.current_warung_id());
create policy warungs_write_admin on warungs
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- products, rates, app_settings: semua pengguna login boleh membaca
-- (daftar harga), hanya admin yang menulis.
create policy products_select on products
  for select to authenticated using (true);
create policy products_write_admin on products
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy rates_select on rates
  for select to authenticated using (true);
create policy rates_write_admin on rates
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy app_settings_select on app_settings
  for select to authenticated using (true);
create policy app_settings_write_admin on app_settings
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- depositors dan depositor_ledger: hanya admin langsung.
-- Mitra mencari penyetor dan saldo lewat fungsi find_depositor (B-03).
create policy depositors_admin on depositors
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy depositor_ledger_admin on depositor_ledger
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- batches dan deposits: admin penuh; mitra membaca milik warungnya.
-- Penulisan lewat fungsi server record_deposit/seal_batch (B-03).
create policy batches_select on batches
  for select to authenticated
  using (public.is_admin() or warung_id = public.current_warung_id());
create policy batches_write_admin on batches
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy deposits_select on deposits
  for select to authenticated
  using (public.is_admin() or warung_id = public.current_warung_id());
create policy deposits_write_admin on deposits
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy deposit_items_select on deposit_items
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from deposits d
      where d.id = deposit_items.deposit_id
        and d.warung_id = public.current_warung_id()
    )
  );
create policy deposit_items_write_admin on deposit_items
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- pickups dan pickup_lines: admin penuh; mitra membaca baris warungnya.
create policy pickups_select on pickups
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from pickup_lines pl
      join batches b on b.id = pl.batch_id
      where pl.pickup_id = pickups.id
        and b.warung_id = public.current_warung_id()
    )
  );
create policy pickups_write_admin on pickups
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy pickup_lines_select on pickup_lines
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from batches b
      where b.id = pickup_lines.batch_id
        and b.warung_id = public.current_warung_id()
    )
  );
create policy pickup_lines_write_admin on pickup_lines
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- warung_ledger: admin penuh; mitra membaca hak warungnya sendiri.
create policy warung_ledger_select on warung_ledger
  for select to authenticated
  using (public.is_admin() or warung_id = public.current_warung_id());
create policy warung_ledger_write_admin on warung_ledger
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Bucket foto privat.
insert into storage.buckets (id, name, public) values
  ('foto-setoran', 'foto-setoran', false),
  ('foto-ambil', 'foto-ambil', false)
on conflict (id) do nothing;

-- foto-setoran/{warung_id}/{client_uuid}.jpg:
-- mitra unggah dan baca folder warungnya; admin semua.
create policy foto_setoran_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'foto-setoran'
    and (
      public.is_admin()
      or (storage.foldername(name))[1] = public.current_warung_id()::text
    )
  );
create policy foto_setoran_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'foto-setoran'
    and (
      public.is_admin()
      or (storage.foldername(name))[1] = public.current_warung_id()::text
    )
  );

-- foto-ambil: hanya admin.
create policy foto_ambil_admin on storage.objects
  for all to authenticated
  using (bucket_id = 'foto-ambil' and public.is_admin())
  with check (bucket_id = 'foto-ambil' and public.is_admin());
