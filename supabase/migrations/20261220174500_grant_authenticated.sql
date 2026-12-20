-- JelantahKu B-02/B-07: izin tabel untuk peran authenticated.
-- RLS tetap yang membatasi baris; grant ini hanya membuka pintu tabelnya
-- untuk Data API. Tanpa grant, query profil dari browser tertolak
-- "permission denied" walaupun policy RLS sudah benar.
-- Anon sengaja tidak diberi akses tabel apa pun.

grant usage on schema public to authenticated;

grant select, insert, update, delete
  on all tables in schema public
  to authenticated;

grant usage, select
  on all sequences in schema public
  to authenticated;

grant execute
  on function public.current_profile_role(),
              public.current_warung_id(),
              public.is_admin()
  to authenticated;

-- Tabel dan sequence berikutnya otomatis dapat grant yang sama.
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public
  grant usage, select on sequences to authenticated;
