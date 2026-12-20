-- JelantahKu B-05: izin tabel untuk service_role (server saja).
-- service_role melewati RLS, tapi tetap butuh grant tabel.
-- Tanpa ini, pembuatan akun mitra gagal di insert profiles:
-- "permission denied for table profiles".

grant usage on schema public to service_role;

grant select, insert, update, delete
  on all tables in schema public
  to service_role;

grant usage, select
  on all sequences in schema public
  to service_role;

alter default privileges in schema public
  grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public
  grant usage, select on sequences to service_role;
