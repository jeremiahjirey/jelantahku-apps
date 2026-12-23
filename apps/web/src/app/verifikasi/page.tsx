import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { LiterText } from "@/components/LiterText";
import {
  HitungHakForm,
  VerifikasiForm,
} from "@/components/VerifikasiForms";

function formatTanggal(tanggal: string) {
  return new Date(`${tanggal}T00:00:00+07:00`).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

interface BarisAmbil {
  id: string;
  liters_warung: number;
  liters_admin: number | null;
  liters_accepted: number | null;
  grade_final: string | null;
  note: string | null;
  photo_path: string | null;
  verified_at: string | null;
  pickups: { scheduled_on: string } | { scheduled_on: string }[] | null;
  batches:
    | { seal_no: string | null; warungs: { name: string } | { name: string }[] | null }
    | { seal_no: string | null; warungs: { name: string } | { name: string }[] | null }[]
    | null;
}

function satu<T>(nilai: T | T[] | null): T | null {
  return Array.isArray(nilai) ? (nilai[0] ?? null) : nilai;
}

export default async function VerifikasiPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("pickup_lines")
    .select(
      "id, liters_warung, liters_admin, liters_accepted, grade_final, note, photo_path, verified_at, pickups(scheduled_on), batches(seal_no, warungs(name))",
    )
    .order("verified_at", { ascending: true, nullsFirst: true })
    .limit(50);

  const baris = (data ?? []) as unknown as BarisAmbil[];
  const menunggu = baris.filter((item) => !item.verified_at);
  const selesai = baris.filter((item) => item.verified_at);

  return (
    <main className="mx-auto w-full max-w-6xl p-8">
      <header>
        <h1 className="text-[32px] font-bold leading-10">Verifikasi</h1>
        <p className="mt-2 text-base text-text-muted">
          Input hasil ambil: liter timbangan admin, liter diterima, mutu
          final, foto, dan catatan penolakan.
        </p>
      </header>

      {error ? (
        <div className="mt-8">
          <ErrorState title="Baris ambil gagal dimuat" description={error.message} />
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-6">
          <section className="flex flex-col gap-6">
            <h2 className="text-xl font-bold">
              Menunggu verifikasi ({menunggu.length})
            </h2>
            {menunggu.length === 0 ? (
              <Card>
                <EmptyState
                  title="Tidak ada jeriken menunggu"
                  description="Buat jadwal di menu Jadwal Ambil; jeriken tersegel yang masuk jadwal akan tampil di sini."
                />
              </Card>
            ) : (
              menunggu.map((item) => {
                const batch = satu(item.batches);
                const warung = batch ? satu(batch.warungs) : null;
                const pickup = satu(item.pickups);
                return (
                  <Card key={item.id}>
                    <p className="font-semibold">
                      {warung?.name ?? "Warung"} · segel {batch?.seal_no ?? "-"}
                    </p>
                    <p className="mt-1 text-sm text-text-muted">
                      {pickup ? formatTanggal(pickup.scheduled_on) : ""} ·
                      catatan warung{" "}
                      <LiterText liters={Number(item.liters_warung)} />
                    </p>
                    <div className="mt-4">
                      <VerifikasiForm
                        pickupLineId={item.id}
                        literWarung={Number(item.liters_warung)}
                      />
                    </div>
                  </Card>
                );
              })
            )}
          </section>

          <Card>
            <h2 className="text-xl font-bold">
              Sudah terverifikasi ({selesai.length})
            </h2>
            {selesai.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="Belum ada hasil ambil"
                  description="Jeriken yang selesai diverifikasi tampil di sini beserta selisihnya."
                />
              </div>
            ) : (
              <ul className="mt-4 flex flex-col divide-y divide-border">
                {selesai.map((item) => {
                  const batch = satu(item.batches);
                  const warung = batch ? satu(batch.warungs) : null;
                  const selisih =
                    item.liters_admin === null
                      ? null
                      : Number(
                          (Number(item.liters_admin) - Number(item.liters_warung)).toFixed(2),
                        );
                  return (
                    <li key={item.id} className="py-3 text-sm">
                      <p className="font-semibold">
                        {warung?.name ?? "Warung"} · segel {batch?.seal_no ?? "-"} ·
                        mutu {item.grade_final ?? "-"}
                      </p>
                      <p className="mt-1 text-text-muted">
                        Warung <LiterText liters={Number(item.liters_warung)} /> ·
                        admin{" "}
                        {item.liters_admin === null ? (
                          "-"
                        ) : (
                          <LiterText liters={Number(item.liters_admin)} />
                        )}{" "}
                        · diterima{" "}
                        {item.liters_accepted === null ? (
                          "-"
                        ) : (
                          <LiterText liters={Number(item.liters_accepted)} />
                        )}
                        {selisih === null ? "" : ` · selisih ${selisih.toLocaleString("id-ID")} L`}
                        {item.photo_path ? " · foto tersimpan" : ""}
                      </p>
                      {item.note ? (
                        <p className="mt-1 text-text-muted">Catatan: {item.note}</p>
                      ) : null}
                      <HitungHakForm pickupLineId={item.id} />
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
