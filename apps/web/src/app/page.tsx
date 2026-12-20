const ringkasan = [
  { label: "Total liter terkumpul", nilai: "—", keterangan: "Menunggu data Supabase" },
  { label: "Warung aktif", nilai: "—", keterangan: "Menunggu data Supabase" },
  { label: "Jeriken siap diambil", nilai: "—", keterangan: "Menunggu data Supabase" },
  { label: "Pembayaran tertunda", nilai: "—", keterangan: "Menunggu data Supabase" },
];

import { requireAdmin } from "@/lib/auth";

export default async function DashboardPage() {
  const admin = await requireAdmin();
  return (
    <main className="mx-auto w-full max-w-6xl p-8">
      <header>
        <h1 className="text-[32px] font-bold leading-10">Dashboard</h1>
        <p className="mt-2 text-base text-text-muted">
          Selamat datang, {admin.full_name}. Ringkasan pengumpulan jelantah dari warung mitra.
        </p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ringkasan.map((item) => (
          <section
            key={item.label}
            className="rounded-xl border border-border bg-surface p-4"
          >
            <p className="text-sm font-semibold text-text-muted">{item.label}</p>
            <p className="mt-3 text-3xl font-bold tabular-nums">{item.nilai}</p>
            <p className="mt-2 text-xs text-text-muted">{item.keterangan}</p>
          </section>
        ))}
      </div>

      <section className="mt-8 rounded-xl border border-border bg-background p-6">
        <h2 className="text-xl font-bold">Alur demo berikutnya</h2>
        <p className="mt-2 text-base leading-6 text-text-muted">
          Login admin, kelola warung, jadwal ambil, verifikasi jeriken, hak
          warung, pembayaran, lalu laporan — tersambung ke Supabase asli pada
          irisan berikutnya.
        </p>
      </section>
    </main>
  );
}
