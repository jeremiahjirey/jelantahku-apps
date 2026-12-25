import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Input } from "@/components/Input";
import { LiterText } from "@/components/LiterText";
import { MoneyText } from "@/components/MoneyText";

/**
 * B-12 Laporan. Liter terkumpul dari liter diterima verifikasi,
 * tingkat penolakan dari grade_final ditolak, penyetor aktif dari
 * deposits periode itu, dan biaya ambil per liter dari total biaya
 * perjalanan ambil periode itu (K12, keputusan Jeremiah 2026-12-25)
 * dibagi liter diterima.
 */

interface BarisAmbil {
  id: string;
  liters_warung: number;
  liters_admin: number | null;
  liters_accepted: number | null;
  grade_final: string | null;
  verified_at: string | null;
  batches:
    | {
        warung_id: string;
        warungs: { name: string } | { name: string }[] | null;
      }
    | {
        warung_id: string;
        warungs: { name: string } | { name: string }[] | null;
      }[]
    | null;
}

interface BarisSetoran {
  liters: number;
  depositor_id: string;
}

interface RingkasanWarung {
  warungId: string;
  nama: string;
  jumlahJeriken: number;
  jumlahDitolak: number;
  literDiterima: number;
}

function satu<T>(nilai: T | T[] | null): T | null {
  return Array.isArray(nilai) ? (nilai[0] ?? null) : nilai;
}

function bulanIniJakarta(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(new Date())
    .slice(0, 7);
}

function bulanValid(bulan: string | undefined): bulan is string {
  return typeof bulan === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(bulan);
}

/** Rentang [awal, akhir) bulan terpilih dalam zona Asia/Jakarta. */
function rentangBulan(bulan: string): { awalIso: string; akhirIso: string } {
  const [tahun, bulanKe] = bulan.split("-").map(Number);
  const awal = new Date(`${bulan}-01T00:00:00+07:00`);
  const akhirBulan =
    bulanKe === 12
      ? `${tahun + 1}-01`
      : `${tahun}-${String(bulanKe + 1).padStart(2, "0")}`;
  const akhir = new Date(`${akhirBulan}-01T00:00:00+07:00`);
  return { awalIso: awal.toISOString(), akhirIso: akhir.toISOString() };
}

function labelBulan(bulan: string): string {
  return new Date(`${bulan}-01T00:00:00+07:00`).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

function bulat2(nilai: number): number {
  return Number(nilai.toFixed(2));
}

function formatPersen(persen: number): string {
  return `${persen.toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`;
}

export default async function LaporanPage({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string }>;
}) {
  await requireAdmin();
  const supabase = await createClient();

  const params = await searchParams;
  const bulan = bulanValid(params.bulan) ? params.bulan : bulanIniJakarta();
  const { awalIso, akhirIso } = rentangBulan(bulan);

  const [ambilResult, setoranResult, perjalananResult] = await Promise.all([
    supabase
      .from("pickup_lines")
      .select(
        "id, liters_warung, liters_admin, liters_accepted, grade_final, verified_at, batches(warung_id, warungs(name))",
      )
      .not("verified_at", "is", null)
      .gte("verified_at", awalIso)
      .lt("verified_at", akhirIso)
      .order("verified_at", { ascending: false })
      .limit(500),
    supabase
      .from("deposits")
      .select("liters, depositor_id")
      .gte("recorded_at", awalIso)
      .lt("recorded_at", akhirIso)
      .limit(2000),
    supabase
      .from("pickups")
      .select("id, scheduled_on, pickup_cost_rp")
      .gte("scheduled_on", `${bulan}-01`)
      .lt("scheduled_on", akhirIso.slice(0, 10))
      .limit(500),
  ]);

  const error =
    ambilResult.error ?? setoranResult.error ?? perjalananResult.error;
  const barisAmbil = (ambilResult.data ?? []) as unknown as BarisAmbil[];
  const barisSetoran = (setoranResult.data ?? []) as unknown as BarisSetoran[];

  const literTerkumpul = bulat2(
    barisAmbil.reduce(
      (sum, item) => sum + Number(item.liters_accepted ?? 0),
      0,
    ),
  );
  const literTidakDiterima = bulat2(
    barisAmbil.reduce(
      (sum, item) =>
        sum +
        Math.max(
          Number(item.liters_admin ?? 0) - Number(item.liters_accepted ?? 0),
          0,
        ),
      0,
    ),
  );
  const jumlahDitolak = barisAmbil.filter(
    (item) => item.grade_final === "ditolak",
  ).length;
  const tingkatPenolakan =
    barisAmbil.length > 0 ? (jumlahDitolak / barisAmbil.length) * 100 : 0;

  const literSetoran = bulat2(
    barisSetoran.reduce((sum, item) => sum + Number(item.liters), 0),
  );
  const penyetorAktif = new Set(barisSetoran.map((item) => item.depositor_id))
    .size;

  const perjalanan = perjalananResult.data ?? [];
  const perjalananBerbiaya = perjalanan.filter(
    (item) => item.pickup_cost_rp !== null,
  );
  const totalBiayaAmbil = perjalananBerbiaya.reduce(
    (sum, item) => sum + Number(item.pickup_cost_rp ?? 0),
    0,
  );
  const biayaPerLiter =
    perjalananBerbiaya.length > 0 && literTerkumpul > 0
      ? Math.round(totalBiayaAmbil / literTerkumpul)
      : null;

  const perWarung = new Map<string, RingkasanWarung>();
  for (const item of barisAmbil) {
    const batch = satu(item.batches);
    const warung = batch ? satu(batch.warungs) : null;
    const warungId = batch?.warung_id ?? "tanpa-warung";
    const ringkasan = perWarung.get(warungId) ?? {
      warungId,
      nama: warung?.name ?? "Warung",
      jumlahJeriken: 0,
      jumlahDitolak: 0,
      literDiterima: 0,
    };
    ringkasan.jumlahJeriken += 1;
    if (item.grade_final === "ditolak") ringkasan.jumlahDitolak += 1;
    ringkasan.literDiterima = bulat2(
      ringkasan.literDiterima + Number(item.liters_accepted ?? 0),
    );
    perWarung.set(warungId, ringkasan);
  }
  const ringkasanWarung = [...perWarung.values()].sort((a, b) =>
    a.nama.localeCompare(b.nama, "id-ID"),
  );

  return (
    <main className="mx-auto w-full max-w-6xl p-8">
      <header>
        <h1 className="text-[32px] font-bold leading-10">Laporan</h1>
        <p className="mt-2 text-base text-text-muted">
          Ringkasan periode {labelBulan(bulan)} (zona Asia/Jakarta): liter
          terkumpul dari hasil verifikasi, tingkat penolakan jeriken,
          penyetor aktif dari setoran tercatat, dan biaya ambil per liter.
        </p>
      </header>

      <div className="mt-8">
        <Card>
          <form
            method="get"
            action="/laporan"
            className="flex flex-wrap items-end gap-4"
          >
            <Input
              label="Periode"
              name="bulan"
              type="month"
              defaultValue={bulan}
              helperText="Verifikasi dan setoran pada bulan ini yang dihitung."
            />
            <Button type="submit">Tampilkan</Button>
            <Link
              href="/laporan"
              className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-semibold text-primary hover:bg-surface"
            >
              Bulan ini
            </Link>
          </form>
        </Card>
      </div>

      {error ? (
        <div className="mt-8">
          <ErrorState
            title="Data laporan gagal dimuat"
            description={error.message}
          />
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-6">
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <p className="text-sm text-text-muted">Liter terkumpul</p>
              <p className="mt-1 text-2xl font-bold">
                <LiterText liters={literTerkumpul} />
              </p>
              <p className="mt-1 text-sm text-text-muted">
                Liter diterima dari {barisAmbil.length} jeriken
                terverifikasi. Setoran tercatat periode ini{" "}
                <LiterText liters={literSetoran} />.
              </p>
            </Card>
            <Card>
              <p className="text-sm text-text-muted">Tingkat penolakan</p>
              <p className="mt-1 text-2xl font-bold">
                {formatPersen(tingkatPenolakan)}
              </p>
              <p className="mt-1 text-sm text-text-muted">
                {jumlahDitolak} dari {barisAmbil.length} jeriken bermutu
                ditolak; <LiterText liters={literTidakDiterima} /> tidak
                diterima.
              </p>
            </Card>
            <Card>
              <p className="text-sm text-text-muted">Penyetor aktif</p>
              <p className="mt-1 text-2xl font-bold">{penyetorAktif}</p>
              <p className="mt-1 text-sm text-text-muted">
                Penyetor berbeda pada {barisSetoran.length} setoran
                tercatat periode ini.
              </p>
            </Card>
            <Card>
              <p className="text-sm text-text-muted">Biaya ambil per liter</p>
              {biayaPerLiter === null ? (
                <>
                  <p className="mt-1 text-2xl font-bold">Belum dicatat</p>
                  <p className="mt-1 text-sm text-text-muted">
                    Isi biaya perjalanan di menu Jadwal Ambil; biaya per
                    liter dihitung dari total biaya periode ini dibagi
                    liter diterima.
                  </p>
                </>
              ) : (
                <>
                  <p className="mt-1 text-2xl font-bold">
                    <MoneyText valueRp={biayaPerLiter} />
                    /L
                  </p>
                  <p className="mt-1 text-sm text-text-muted">
                    Total biaya {perjalananBerbiaya.length} perjalanan{" "}
                    <MoneyText valueRp={totalBiayaAmbil} /> dibagi liter
                    diterima periode ini (keputusan K12).
                  </p>
                </>
              )}
            </Card>
          </section>

          <Card>
            <h2 className="text-xl font-bold">
              Per warung ({ringkasanWarung.length})
            </h2>
            {ringkasanWarung.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="Belum ada verifikasi pada periode ini"
                  description="Jeriken yang selesai diverifikasi pada bulan terpilih tampil di sini per warung."
                />
              </div>
            ) : (
              <ul className="mt-4 flex flex-col divide-y divide-border">
                {ringkasanWarung.map((item) => (
                  <li key={item.warungId} className="py-3 text-sm">
                    <p className="font-semibold">{item.nama}</p>
                    <p className="mt-1 text-text-muted">
                      <LiterText liters={item.literDiterima} /> diterima ·{" "}
                      {item.jumlahJeriken} jeriken
                      {item.jumlahDitolak > 0
                        ? ` · ${item.jumlahDitolak} ditolak`
                        : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </main>
  );
}
