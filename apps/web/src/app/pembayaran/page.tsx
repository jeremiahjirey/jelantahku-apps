import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { MoneyText } from "@/components/MoneyText";
import { BayarForm } from "@/components/PembayaranForms";

const LABEL_ENTRI: Record<string, string> = {
  klaim_setoran: "Klaim setoran",
  fee_jasa: "Fee jasa",
  potongan_selisih: "Potongan selisih",
  pembayaran: "Pembayaran",
  penyesuaian: "Penyesuaian",
};

interface Warung {
  id: string;
  name: string;
  is_active: boolean;
}

interface EntriLedger {
  id: number;
  warung_id: string;
  type: string;
  amount_rp: number;
  note: string | null;
  created_at: string;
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

export default async function PembayaranPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [warungResult, ledgerResult] = await Promise.all([
    supabase
      .from("warungs")
      .select("id, name, is_active")
      .order("name", { ascending: true }),
    supabase
      .from("warung_ledger")
      .select("id, warung_id, type, amount_rp, note, created_at")
      .order("created_at", { ascending: false })
      .limit(200),
  ]);

  const error = warungResult.error ?? ledgerResult.error;
  const warungs = (warungResult.data ?? []) as Warung[];
  const entri = (ledgerResult.data ?? []) as EntriLedger[];

  const perWarung = warungs.map((warung) => {
    const entriWarung = entri.filter((item) => item.warung_id === warung.id);
    const sisa = entriWarung.reduce(
      (sum, item) => sum + Number(item.amount_rp),
      0,
    );
    return { warung, entriWarung, sisa };
  });
  const menunggu = perWarung.filter((item) => item.sisa > 0);
  const lunas = perWarung.filter((item) => item.sisa <= 0);
  const totalMenunggu = menunggu.reduce((sum, item) => sum + item.sisa, 0);

  return (
    <main className="mx-auto w-full max-w-6xl p-8">
      <header>
        <h1 className="text-[32px] font-bold leading-10">Pembayaran</h1>
        <p className="mt-2 text-base text-text-muted">
          Hak warung dari hasil verifikasi, dibayar sebagai entri ledger
          negatif. Total menunggu pembayaran{" "}
          <MoneyText valueRp={totalMenunggu} />.
        </p>
      </header>

      {error ? (
        <div className="mt-8">
          <ErrorState
            title="Data pembayaran gagal dimuat"
            description={error.message}
          />
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-6">
          <section className="flex flex-col gap-6">
            <h2 className="text-xl font-bold">
              Menunggu pembayaran ({menunggu.length})
            </h2>
            {menunggu.length === 0 ? (
              <Card>
                <EmptyState
                  title="Tidak ada hak menunggu pembayaran"
                  description="Hitung hak warung di menu Verifikasi; warung dengan sisa hak akan tampil di sini."
                />
              </Card>
            ) : (
              menunggu.map(({ warung, entriWarung, sisa }) => (
                <Card key={warung.id}>
                  <p className="font-semibold">
                    {warung.name}
                    {warung.is_active ? "" : " · nonaktif"}
                  </p>
                  <p className="mt-1 text-sm text-text-muted">
                    Sisa hak <MoneyText valueRp={sisa} />
                  </p>
                  <ul className="mt-3 flex flex-col divide-y divide-border">
                    {entriWarung.slice(0, 10).map((item) => (
                      <li
                        key={item.id}
                        className="flex flex-wrap justify-between gap-2 py-2 text-sm"
                      >
                        <span>
                          {LABEL_ENTRI[item.type] ?? item.type}
                          {item.note ? (
                            <span className="text-text-muted">
                              {" "}
                              · {item.note}
                            </span>
                          ) : null}
                          <span className="text-text-muted">
                            {" "}
                            · {formatTanggalWaktu(item.created_at)}
                          </span>
                        </span>
                        <MoneyText valueRp={Number(item.amount_rp)} />
                      </li>
                    ))}
                  </ul>
                  <BayarForm warungId={warung.id} sisaRp={sisa} />
                </Card>
              ))
            )}
          </section>

          <Card>
            <h2 className="text-xl font-bold">
              Sudah lunas / belum ada hak ({lunas.length})
            </h2>
            {lunas.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="Belum ada warung lunas"
                  description="Warung yang sisa haknya nol tampil di sini."
                />
              </div>
            ) : (
              <ul className="mt-4 flex flex-col divide-y divide-border">
                {lunas.map(({ warung, sisa }) => (
                  <li
                    key={warung.id}
                    className="flex flex-wrap justify-between gap-2 py-3 text-sm"
                  >
                    <span className="font-semibold">
                      {warung.name}
                      {warung.is_active ? "" : " · nonaktif"}
                    </span>
                    <MoneyText valueRp={sisa} />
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
