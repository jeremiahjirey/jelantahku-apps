import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Input } from "@/components/Input";
import { LiterText } from "@/components/LiterText";
import { MoneyText } from "@/components/MoneyText";
import { StatusBadge } from "@/components/StatusBadge";

export default function KomponenPage() {
  return (
    <main className="mx-auto w-full max-w-6xl p-8">
      <header>
        <h1 className="text-[32px] font-bold leading-10">Komponen Dasar Web</h1>
        <p className="mt-2 text-base text-text-muted">
          Etalase komponen F0-3 sesuai DESIGN.md. Halaman ini untuk verifikasi
          tampilan, bukan halaman bisnis.
        </p>
      </header>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Button</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="accent">Accent</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
          <Button disabled>Nonaktif</Button>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Input</h2>
        <div className="mt-4 grid max-w-2xl gap-4">
          <Input
            label="Nama warung"
            placeholder="Contoh: Warung Bu Sari"
            helperText="Nama yang tampil di daftar warung mitra."
          />
          <Input
            label="Nomor HP mitra"
            placeholder="08xxxxxxxxxx"
            error="Nomor HP belum valid."
          />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">StatusBadge</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <StatusBadge status="dicatat" />
          <StatusBadge status="dalam_jeriken" />
          <StatusBadge status="diambil" />
          <StatusBadge status="terverifikasi" />
          <StatusBadge status="ditolak" />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Card, MoneyText, LiterText</h2>
        <Card className="mt-4 max-w-md">
          <p className="text-sm font-semibold text-text-muted">
            Contoh hak warung
          </p>
          <p className="mt-3 text-3xl font-bold">
            <MoneyText valueRp={45000} />
          </p>
          <p className="mt-2 text-sm text-text-muted">
            Dari <LiterText liters={10} /> minyak terverifikasi.
          </p>
        </Card>
      </section>

      <section className="mt-8 grid gap-4 lg:grid-cols-2">
        <EmptyState
          title="Belum ada jeriken"
          description="Jeriken yang sudah tersegel akan tampil di sini setelah warung mencatat setoran."
          action={<Button variant="secondary">Lihat warung</Button>}
        />
        <ErrorState
          title="Data gagal dimuat"
          description="Koneksi ke server terputus. Periksa jaringan lalu coba lagi."
        />
      </section>
    </main>
  );
}
