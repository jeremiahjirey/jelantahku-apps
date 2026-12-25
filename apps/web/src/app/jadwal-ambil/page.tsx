import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { LiterText } from "@/components/LiterText";
import {
  BiayaAmbilForm,
  BuatJadwalForm,
  CetakButton,
} from "@/components/JadwalForms";

const namaHari = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

function formatTanggal(tanggal: string) {
  return new Date(`${tanggal}T00:00:00+07:00`).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

export default async function JadwalAmbilPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [
    { data: warungs, error: warungError },
    { data: batches },
    { data: pickups, error: pickupError },
  ] = await Promise.all([
    supabase
      .from("warungs")
      .select("id, name, kecamatan, pickup_day")
      .eq("is_active", true)
      .order("pickup_day", { ascending: true })
      .order("name", { ascending: true }),
    supabase
      .from("batches")
      .select("id, warung_id, seal_no, status")
      .eq("status", "tersegel"),
    supabase
      .from("pickups")
      .select(
        "id, scheduled_on, status, pickup_cost_rp, pickup_lines(id, liters_warung, verified_at, batches(seal_no, warungs(name)))",
      )
      .order("scheduled_on", { ascending: false })
      .limit(10),
  ]);

  const jerikenPerWarung = new Map<string, number>();
  for (const batch of batches ?? []) {
    jerikenPerWarung.set(
      batch.warung_id,
      (jerikenPerWarung.get(batch.warung_id) ?? 0) + 1,
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl p-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold leading-10">Jadwal Ambil</h1>
          <p className="mt-2 text-base text-text-muted">
            Warung per hari ambil, jeriken tersegel, dan jadwal pengambilan.
          </p>
        </div>
        <div className="print:hidden">
          <CetakButton />
        </div>
      </header>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[360px_1fr]">
        <Card className="print:hidden">
          <h2 className="text-xl font-bold">Buat jadwal</h2>
          <div className="mt-4">
            <BuatJadwalForm />
          </div>
        </Card>

        <section className="flex flex-col gap-6">
          <Card>
            <h2 className="text-xl font-bold">Warung per hari ambil</h2>
            {warungError ? (
              <div className="mt-4">
                <ErrorState
                  title="Warung gagal dimuat"
                  description={warungError.message}
                />
              </div>
            ) : !warungs || warungs.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="Belum ada warung aktif"
                  description="Tambah warung dan atur hari ambilnya di menu Warung."
                />
              </div>
            ) : (
              <ul className="mt-4 flex flex-col divide-y divide-border">
                {warungs.map((warung) => (
                  <li
                    key={warung.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3"
                  >
                    <div>
                      <p className="font-semibold">{warung.name}</p>
                      <p className="text-sm text-text-muted">
                        {warung.kecamatan ?? "Kecamatan belum diisi"}
                      </p>
                    </div>
                    <p className="text-sm font-semibold">
                      {warung.pickup_day === null
                        ? "Hari ambil belum ditentukan"
                        : namaHari[warung.pickup_day]}
                      {" · "}
                      {jerikenPerWarung.get(warung.id) ?? 0} jeriken tersegel
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <h2 className="text-xl font-bold">Jadwal pengambilan</h2>
            {pickupError ? (
              <div className="mt-4">
                <ErrorState
                  title="Jadwal gagal dimuat"
                  description={pickupError.message}
                />
              </div>
            ) : !pickups || pickups.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="Belum ada jadwal"
                  description="Buat jadwal dari tanggal ambil; jeriken tersegel warung hari itu otomatis masuk."
                />
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-5">
                {pickups.map((pickup) => (
                  <div key={pickup.id}>
                    <p className="font-semibold">
                      {formatTanggal(pickup.scheduled_on)} · {pickup.status}
                    </p>
                    <ul className="mt-2 flex flex-col divide-y divide-border">
                      {(pickup.pickup_lines ?? []).map((line) => {
                        const batch = Array.isArray(line.batches)
                          ? line.batches[0]
                          : line.batches;
                        const warung = batch
                          ? Array.isArray(batch.warungs)
                            ? batch.warungs[0]
                            : batch.warungs
                          : null;
                        return (
                          <li
                            key={line.id}
                            className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
                          >
                            <span>
                              {warung?.name ?? "Warung"} · segel{" "}
                              {batch?.seal_no ?? "-"}
                            </span>
                            <span className="font-semibold">
                              <LiterText liters={Number(line.liters_warung)} />
                              {line.verified_at ? " · terverifikasi" : ""}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                    <BiayaAmbilForm pickupId={pickup.id} biayaRp={pickup.pickup_cost_rp} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </section>
      </div>
    </main>
  );
}
