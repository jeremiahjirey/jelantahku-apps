# JelantahKu

Sebelum melakukan apa pun di repo ini, baca seluruh `DESIGN.md` dan jalankan "Protokol agent" di bagian 0.

- Kerjakan hanya bagian developer yang tertulis di `.dev-role` (A atau B).
- Riwayat chat tidak ikut pindah akun. Simpan progres di checklist `DESIGN.md`, lalu commit dan push setiap satu sub-langkah.
- Jangan centang `[x]` sebelum lolos "Definisi selesai".
- Jangan menebak keputusan terbuka (bagian 7). Tanyakan.
- Jawab pengguna dalam Bahasa Indonesia.

## Kolaborasi hybrid (disepakati 2026-12-15)

Dev B asli belum ditemukan, jadi sementara Jeremiah merangkap Dev A dan Dev B, dan Muse (Alonica) diundang sebagai kolaborator GitHub dengan aturan berikut:

- Muse boleh commit dan push hanya ke branch peran yang sedang aktif (`dev-a` atau `dev-b` sesuai `.dev-role` sesi), tidak pernah ke `main`.
- Pull request, komentar, dan merge hanya dilakukan Jeremiah, kecuali ia meminta terpisah secara eksplisit.
- Satu penulis per branch pada satu waktu. Sebelum Muse push, repo lokal Jeremiah harus bersih dan sinkron dengan origin; setelah Muse push, Jeremiah pull dan menguji di laptopnya sebelum PR/merge.
- Setiap write GitHub oleh Muse memerlukan approval Jeremiah. Commit dibuat kecil, checklist dan catatan lanjutan `DESIGN.md` diperbarui dalam commit yang sama, tanpa force-push dan tanpa amend commit yang sudah ter-push.
- Author/committer commit Muse tercatat di GitHub sebagai `jeremiahjirey`, jadi badan pesan commit Muse wajib memuat penanda jujur: "Dikerjakan oleh Muse (Alonica), direview Jeremiah."
- Prioritas presentasi (diputuskan 2026-12-20): website admin yang tersambung Supabase asli adalah demo utama, aplikasi mobile ditampilkan sebagai mockup dan rencana pengembangan. Tarif atau asumsi demo ditandai eksplisit sebagai asumsi presentasi, bukan keputusan bisnis final. Tugas hanya ditandai `[x]` bila definisi selesai benar-benar terpenuhi dan teruji.
