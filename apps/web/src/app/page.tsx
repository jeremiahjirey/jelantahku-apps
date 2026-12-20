function formatLiter(value: number) {
  return `${value.toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} L`;
}

function formatRupiah(value: number) {
  return `Rp${value.toLocaleString("id-ID")}`;
}

import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const admin = await requireAdmin();
  const supabase = await createClient();

  const [{ count: warungAktif }, { count: jerikenSiap }, { data: lines }, { data: ledger }] =
    await Promise.all([
      supabase
        .from("warungs")
        .select("id", { count: "exact", head: true })
        .eq("is_active", true),
      supabase
        .from("batches")
        .select("id", { count: "exact", head: true })
        .eq("status", "tersegel"),
      supabase.from("pickup_lines").select("liters_accepted"),
      supabase.from("warung_ledger").select("amount_rp"),
    ]);

  const totalLiter = (lines ?? []).reduce(
    (sum, line) => sum + Number(line.liters_accepted ?? 0),
    0,
  );
  const pembayaranTertunda = (ledger ?? []).reduce(
    (sum, entry) => sum + entry.amount_rp,
    0,
  );

  const ringkasan = [
    {
      label: "Total liter terkumpul",
      nilai: formatLiter(totalLiter),
      keterangan: "Liter diterima hasil verifikasi",
    },
    {
      label: "Warung aktif",
      nilai: String(warungAktif ?? 0),
      keterangan: "Warung mitra terdaftar aktif",
    },
    {
      label: "Jeriken siap diambil",
      nilai: String(jerikenSiap ?? 0),
      keterangan: "Jeriken tersegel menunggu ambil",
    },
    {
      label: "Pembayaran tertunda",
      nilai: formatRupiah(Math.max(pembayaranTertunda, 0)),
      keterangan: "Hak warung belum dibayar",
    },
  ];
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
