import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import {
  BuatMitraForm,
  StatusWarungButton,
  TambahWarungForm,
} from "@/components/WarungForms";

const namaHari = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

export default async function WarungPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data: warungs, error } = await supabase
    .from("warungs")
    .select("id, name, address, kecamatan, pickup_day, is_active")
    .order("created_at", { ascending: true });

  const { data: mitras } = await supabase
    .from("profiles")
    .select("id, full_name, warung_id")
    .eq("role", "mitra");

  return (
    <main className="mx-auto w-full max-w-6xl p-8">
      <header>
        <h1 className="text-[32px] font-bold leading-10">Warung Mitra</h1>
        <p className="mt-2 text-base text-text-muted">
          Kelola warung, hari ambil, dan akun mitra.
        </p>
      </header>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[360px_1fr]">
        <Card>
          <h2 className="text-xl font-bold">Tambah warung</h2>
          <div className="mt-4">
            <TambahWarungForm />
          </div>
        </Card>

        <section className="flex flex-col gap-4">
          {error ? (
            <ErrorState
              title="Warung gagal dimuat"
              description={error.message}
            />
          ) : !warungs || warungs.length === 0 ? (
            <EmptyState
              title="Belum ada warung"
              description="Tambah warung mitra pertama lewat formulir di samping."
            />
          ) : (
            warungs.map((warung) => {
              const mitraWarung = (mitras ?? []).filter(
                (mitra) => mitra.warung_id === warung.id,
              );
              return (
                <Card key={warung.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold">{warung.name}</h2>
                      <p className="mt-1 text-sm text-text-muted">
                        {[warung.address, warung.kecamatan]
                          .filter(Boolean)
                          .join(", ") || "Alamat belum diisi"}
                      </p>
                      <p className="mt-1 text-sm text-text-muted">
                        Hari ambil:{" "}
                        {warung.pickup_day === null
                          ? "belum ditentukan"
                          : namaHari[warung.pickup_day]}
                        {" · "}
                        {warung.is_active ? "Aktif" : "Nonaktif"}
                      </p>
                      <p className="mt-1 text-sm text-text-muted">
                        Mitra:{" "}
                        {mitraWarung.length === 0
                          ? "belum ada akun"
                          : mitraWarung
                              .map((mitra) => mitra.full_name)
                              .join(", ")}
                      </p>
                    </div>
                    <StatusWarungButton
                      warungId={warung.id}
                      isActive={warung.is_active}
                    />
                  </div>
                  <details className="mt-4">
                    <summary className="cursor-pointer text-sm font-semibold">
                      Buat akun mitra untuk warung ini
                    </summary>
                    <BuatMitraForm warungId={warung.id} />
                  </details>
                </Card>
              );
            })
          )}
        </section>
      </div>
    </main>
  );
}
