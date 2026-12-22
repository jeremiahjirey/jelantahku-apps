import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { MoneyText } from "@/components/MoneyText";
import {
  StatusProdukButton,
  TambahProdukForm,
  TambahTarifForm,
  UbahHargaProdukForm,
} from "@/components/HargaForms";

const daftarMutu = ["A", "B", "C"] as const;

function hariIniJakarta(): string {
  // en-CA menghasilkan format YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function formatTanggal(tanggal: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${tanggal}T00:00:00+07:00`));
}

export default async function HargaPage() {
  await requireAdmin();
  const supabase = await createClient();
  const hariIni = hariIniJakarta();

  const { data: rates, error: ratesError } = await supabase
    .from("rates")
    .select("id, grade, value_per_liter_rp, effective_from")
    .order("effective_from", { ascending: false });

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, name, unit, price_rp, is_active")
    .order("name", { ascending: true });

  const { data: settings, error: settingsError } = await supabase
    .from("app_settings")
    .select("key, value")
    .in("key", ["fee_per_liter_rp", "sell_price_per_liter_rp"]);

  const tarifBerlaku = daftarMutu.map((mutu) => ({
    mutu,
    tarif: (rates ?? []).find(
      (rate) => rate.grade === mutu && rate.effective_from <= hariIni,
    ),
  }));

  const nilaiSetting = (key: string) => {
    const row = (settings ?? []).find((setting) => setting.key === key);
    return row ? Number(row.value) : null;
  };
  const upahMitra = nilaiSetting("fee_per_liter_rp");
  const hargaJualPt = nilaiSetting("sell_price_per_liter_rp");

  return (
    <main className="mx-auto w-full max-w-6xl p-8">
      <header>
        <h1 className="text-[32px] font-bold leading-10">Kelola Harga</h1>
        <p className="mt-2 text-base text-text-muted">
          Tarif jelantah per mutu dan harga sembako. Tarif baru berlaku dari
          tanggalnya sendiri; catatan lama tidak berubah.
        </p>
      </header>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Tarif berlaku hari ini</h2>
        {ratesError ? (
          <div className="mt-4">
            <ErrorState
              title="Tarif gagal dimuat"
              description={ratesError.message}
            />
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {tarifBerlaku.map(({ mutu, tarif }) => (
              <Card key={mutu}>
                <p className="text-sm font-semibold text-text-muted">
                  Mutu {mutu}
                </p>
                {tarif ? (
                  <>
                    <p className="mt-2 text-2xl font-bold">
                      <MoneyText valueRp={tarif.value_per_liter_rp} />
                      <span className="text-base font-semibold text-text-muted">
                        {" "}
                        / liter
                      </span>
                    </p>
                    <p className="mt-1 text-sm text-text-muted">
                      Berlaku sejak {formatTanggal(tarif.effective_from)}
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-base text-text-muted">
                    Belum ada tarif yang berlaku.
                  </p>
                )}
              </Card>
            ))}
          </div>
        )}
      </section>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[360px_1fr]">
        <Card>
          <h2 className="text-xl font-bold">Tambah tarif</h2>
          <div className="mt-4">
            <TambahTarifForm hariIni={hariIni} />
          </div>
        </Card>

        <section>
          <h2 className="text-xl font-bold">Riwayat tarif</h2>
          <div className="mt-4 flex flex-col gap-4">
            {ratesError ? (
              <ErrorState
                title="Riwayat tarif gagal dimuat"
                description={ratesError.message}
              />
            ) : !rates || rates.length === 0 ? (
              <EmptyState
                title="Belum ada tarif"
                description="Tambah tarif pertama lewat formulir di samping."
              />
            ) : (
              rates.map((rate) => (
                <Card key={rate.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold">
                        Mutu {rate.grade}
                      </h3>
                      <p className="mt-1 text-sm text-text-muted">
                        Berlaku mulai {formatTanggal(rate.effective_from)}
                        {rate.effective_from > hariIni
                          ? " · belum berlaku"
                          : ""}
                      </p>
                    </div>
                    <p className="text-base font-bold">
                      <MoneyText valueRp={rate.value_per_liter_rp} />
                      <span className="font-semibold text-text-muted">
                        {" "}
                        / liter
                      </span>
                    </p>
                  </div>
                </Card>
              ))
            )}
          </div>
        </section>
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Asumsi demo presentasi</h2>
        <div className="mt-4">
          {settingsError ? (
            <ErrorState
              title="Pengaturan gagal dimuat"
              description={settingsError.message}
            />
          ) : (
            <Card>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm font-semibold text-text-muted">
                    Upah mitra
                  </p>
                  <p className="mt-1 text-xl font-bold">
                    {upahMitra === null ? (
                      "Belum diatur"
                    ) : (
                      <>
                        <MoneyText valueRp={upahMitra} />
                        <span className="text-base font-semibold text-text-muted">
                          {" "}
                          / liter
                        </span>
                      </>
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-text-muted">
                    Harga jual ke PT
                  </p>
                  <p className="mt-1 text-xl font-bold">
                    {hargaJualPt === null ? (
                      "Belum diatur"
                    ) : (
                      <>
                        <MoneyText valueRp={hargaJualPt} />
                        <span className="text-base font-semibold text-text-muted">
                          {" "}
                          / liter
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm text-text-muted">
                Ditampilkan hanya-baca sebagai asumsi demo, bukan keputusan
                bisnis final.
              </p>
            </Card>
          )}
        </div>
      </section>

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[360px_1fr]">
        <Card>
          <h2 className="text-xl font-bold">Tambah produk sembako</h2>
          <div className="mt-4">
            <TambahProdukForm />
          </div>
        </Card>

        <section>
          <h2 className="text-xl font-bold">Produk sembako</h2>
          <div className="mt-4 flex flex-col gap-4">
            {productsError ? (
              <ErrorState
                title="Produk gagal dimuat"
                description={productsError.message}
              />
            ) : !products || products.length === 0 ? (
              <EmptyState
                title="Belum ada produk"
                description="Tambah produk sembako pertama lewat formulir di samping."
              />
            ) : (
              products.map((product) => (
                <Card key={product.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-bold">{product.name}</h3>
                      <p className="mt-1 text-sm text-text-muted">
                        <MoneyText valueRp={product.price_rp} /> /{" "}
                        {product.unit}
                        {" · "}
                        {product.is_active ? "Aktif" : "Nonaktif"}
                      </p>
                    </div>
                    <StatusProdukButton
                      productId={product.id}
                      isActive={product.is_active}
                    />
                  </div>
                  <UbahHargaProdukForm
                    productId={product.id}
                    hargaSekarang={product.price_rp}
                  />
                </Card>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
