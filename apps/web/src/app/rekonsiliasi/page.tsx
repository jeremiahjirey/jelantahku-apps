import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Input } from "@/components/Input";
import { LiterText } from "@/components/LiterText";

/**
 * B-10 Rekonsiliasi (baca saja, tanpa migration baru).
 *
 * Selisih memakai konvensi keputusan K1: selisih = liter warung - liter
 * admin, dan yang ditandai adalah kelebihan di atas toleransi
 * (app_settings.tolerance_pct, seed demo 5) dari liter warung. Ini
 * sengaja dibalik dari view v_rekonsiliasi B-01 yang menghitung
 * admin - warung, supaya angka di halaman ini sama dengan angka yang
 * memotong hak warung lewat potongan_selisih di B-04. Halaman ini
 * hanya menandai; tidak menulis ledger apa pun.
 */

interface BarisAmbil {
  id: string;
  liters_warung: number;
  liters_admin: number | null;
  liters_accepted: number | null;
  grade_final: string | null;
  note: string | null;
  verified_at: string | null;
  batches:
    | {
        seal_no: string | null;
        warung_id: string;
        warungs: { name: string } | { name: string }[] | null;
      }
    | {
        seal_no: string | null;
        warung_id: string;
        warungs: { name: string } | { name: string }[] | null;
      }[]
    | null;
}

interface RingkasanWarung {
  warungId: string;
  nama: string;
  jumlahJeriken: number;
  jumlahDitolak: number;
  jumlahMelewati: number;
  literWarung: number;
  literAdmin: number;
  literDiterima: number;
}

function satu<T>(nilai: T | T[] | null): T | null {
  return Array.isArray(nilai) ? (nilai[0] ?? null) : nilai;
}

function bulanIniJakarta(): string {
  // en-CA menghasilkan format YYYY-MM-DD; ambil YYYY-MM-nya.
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
  const akhirBulan = bulanKe === 12 ? `${tahun + 1}-01` : `${tahun}-${String(bulanKe + 1).padStart(2, "0")}`;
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

function formatTanggalWaktu(iso: string) {
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });
}

function bulat2(nilai: number): number {
  return Number(nilai.toFixed(2));
}

/** Selisih bisa negatif (timbangan admin lebih besar), jadi diformat sendiri. */
function formatSelisih(liter: number): string {
  return `${liter.toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} L`;
}

function formatPersen(persen: number): string {
  return `${persen.toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`;
}

export default async function RekonsiliasiPage({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string }>;
}) {
  await requireAdmin();
  const supabase = await createClient();

  const params = await searchParams;
  const bulan = bulanValid(params.bulan) ? params.bulan : bulanIniJakarta();
  const { awalIso, akhirIso } = rentangBulan(bulan);

  const [barisResult, settingsResult] = await Promise.all([
    supabase
      .from("pickup_lines")
      .select(
        "id, liters_warung, liters_admin, liters_accepted, grade_final, note, verified_at, batches(seal_no, warung_id, warungs(name))",
      )
      .not("verified_at", "is", null)
      .not("liters_admin", "is", null)
      .gte("verified_at", awalIso)
      .lt("verified_at", akhirIso)
      .order("verified_at", { ascending: false })
      .limit(500),
    supabase
      .from("app_settings")
      .select("key, value")
      .in("key", ["tolerance_pct"]),
  ]);

  const error = barisResult.error ?? settingsResult.error;
  const baris = (barisResult.data ?? []) as unknown as BarisAmbil[];

  // Toleransi dibaca dari app_settings, bukan ditulis di kode (DESIGN.md);
  // 5 hanya cadangan bila barisnya belum ada, sama dengan seed demo.
  const barisToleransi = (settingsResult.data ?? []).find(
    (setting) => setting.key === "tolerance_pct",
  );
  const toleransiPersen = barisToleransi ? Number(barisToleransi.value) : 5;

  const melewatiToleransi = (literWarung: number, literAdmin: number) =>
    literWarung - literAdmin > (toleransiPersen / 100) * literWarung;

  const perWarung = new Map<string, RingkasanWarung>();
  for (const item of baris) {
    const batch = satu(item.batches);
    const warung = batch ? satu(batch.warungs) : null;
    const warungId = batch?.warung_id ?? "tanpa-warung";
    const literWarung = Number(item.liters_warung);
    const literAdmin = Number(item.liters_admin ?? 0);

    const ringkasan = perWarung.get(warungId) ?? {
      warungId,
      nama: warung?.name ?? "Warung",
      jumlahJeriken: 0,
      jumlahDitolak: 0,
      jumlahMelewati: 0,
      literWarung: 0,
      literAdmin: 0,
      literDiterima: 0,
    };
    ringkasan.jumlahJeriken += 1;
    if (item.grade_final === "ditolak") ringkasan.jumlahDitolak += 1;
    if (melewatiToleransi(literWarung, literAdmin)) {
      ringkasan.jumlahMelewati += 1;
    }
    ringkasan.literWarung = bulat2(ringkasan.literWarung + literWarung);
    ringkasan.literAdmin = bulat2(ringkasan.literAdmin + literAdmin);
    ringkasan.literDiterima = bulat2(
      ringkasan.literDiterima + Number(item.liters_accepted ?? 0),
    );
    perWarung.set(warungId, ringkasan);
  }
  const ringkasanWarung = [...perWarung.values()].sort((a, b) =>
    a.nama.localeCompare(b.nama, "id-ID"),
  );
  const totalMelewati = ringkasanWarung.reduce(
    (sum, item) => sum + item.jumlahMelewati,
    0,
  );

  return (
    <main className="mx-auto w-full max-w-6xl p-8">
      <header>
        <h1 className="text-[32px] font-bold leading-10">Rekonsiliasi</h1>
        <p className="mt-2 text-base text-text-muted">
          Selisih liter warung dikurangi timbangan admin per warung dan
          periode {labelBulan(bulan)}. Jeriken ditandai bila selisihnya
          melewati toleransi {formatPersen(toleransiPersen)} dari liter
          warung (keputusan K1). Halaman ini hanya menandai; potongan hak
          tetap dihitung di menu Verifikasi.
        </p>
      </header>

      <div className="mt-8">
      <Card>
        <form
          method="get"
          action="/rekonsiliasi"
          className="flex flex-wrap items-end gap-4"
        >
          <Input
            label="Periode (bulan verifikasi)"
            name="bulan"
            type="month"
            defaultValue={bulan}
            helperText="Berdasarkan tanggal verifikasi, zona Asia/Jakarta."
          />
          <Button type="submit">Tampilkan</Button>
          <Link
            href="/rekonsiliasi"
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
            title="Data rekonsiliasi gagal dimuat"
            description={error.message}
          />
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-6">
          <section className="flex flex-col gap-6">
            <h2 className="text-xl font-bold">
              Ringkasan per warung ({ringkasanWarung.length}) ·{" "}
              {totalMelewati} jeriken melewati toleransi
            </h2>
            {ringkasanWarung.length === 0 ? (
              <Card>
                <EmptyState
                  title="Belum ada verifikasi pada periode ini"
                  description="Jeriken yang selesai diverifikasi pada bulan terpilih tampil di sini beserta selisihnya."
                />
              </Card>
            ) : (
              ringkasanWarung.map((item) => {
                const selisih = bulat2(item.literWarung - item.literAdmin);
                const selisihPersen =
                  item.literWarung > 0
                    ? (selisih / item.literWarung) * 100
                    : 0;
                const agregatMelewati =
                  selisihPersen > toleransiPersen;
                return (
                  <Card key={item.warungId}>
                    <p className="font-semibold">
                      {item.nama} · {item.jumlahJeriken} jeriken
                      {item.jumlahDitolak > 0
                        ? ` · ${item.jumlahDitolak} ditolak`
                        : ""}
                    </p>
                    <p className="mt-1 text-sm text-text-muted">
                      Warung <LiterText liters={item.literWarung} /> · admin{" "}
                      <LiterText liters={item.literAdmin} /> · diterima{" "}
                      <LiterText liters={item.literDiterima} /> · selisih{" "}
                      {formatSelisih(selisih)} ({formatPersen(selisihPersen)}
                      )
                    </p>
                    {item.jumlahMelewati > 0 ? (
                      <p className="mt-1 text-sm font-semibold text-danger">
                        {item.jumlahMelewati} jeriken melewati toleransi
                        {agregatMelewati
                          ? "; selisih total periode ini juga melewati toleransi."
                          : "."}
                      </p>
                    ) : (
                      <p className="mt-1 text-sm text-text-muted">
                        Semua jeriken dalam toleransi.
                      </p>
                    )}
                  </Card>
                );
              })
            )}
          </section>

          <Card>
            <h2 className="text-xl font-bold">
              Rincian jeriken terverifikasi ({baris.length})
            </h2>
            {baris.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="Tidak ada rincian pada periode ini"
                  description="Ganti bulan pada filter di atas, atau verifikasi jeriken di menu Verifikasi."
                />
              </div>
            ) : (
              <ul className="mt-4 flex flex-col divide-y divide-border">
                {baris.map((item) => {
                  const batch = satu(item.batches);
                  const warung = batch ? satu(batch.warungs) : null;
                  const literWarung = Number(item.liters_warung);
                  const literAdmin = Number(item.liters_admin ?? 0);
                  const selisih = bulat2(literWarung - literAdmin);
                  const selisihPersen =
                    literWarung > 0 ? (selisih / literWarung) * 100 : 0;
                  const melewati = melewatiToleransi(literWarung, literAdmin);
                  return (
                    <li key={item.id} className="py-3 text-sm">
                      <p className="font-semibold">
                        {warung?.name ?? "Warung"} · segel{" "}
                        {batch?.seal_no ?? "-"} · mutu{" "}
                        {item.grade_final ?? "-"}
                        {melewati ? (
                          <span className="text-danger">
                            {" "}
                            · melewati toleransi
                          </span>
                        ) : (
                          <span className="text-text-muted">
                            {" "}
                            · dalam toleransi
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-text-muted">
                        {item.verified_at
                          ? formatTanggalWaktu(item.verified_at)
                          : ""}{" "}
                        · warung <LiterText liters={literWarung} /> · admin{" "}
                        <LiterText liters={literAdmin} /> · diterima{" "}
                        {item.liters_accepted === null ? (
                          "-"
                        ) : (
                          <LiterText liters={Number(item.liters_accepted)} />
                        )}{" "}
                        · selisih {formatSelisih(selisih)} (
                        {formatPersen(selisihPersen)})
                      </p>
                      {item.note ? (
                        <p className="mt-1 text-text-muted">
                          Catatan: {item.note}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      )}
    </main>
  );
}
