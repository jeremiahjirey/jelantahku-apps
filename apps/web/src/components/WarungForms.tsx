"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import {
  buatAkunMitra,
  tambahWarung,
  ubahStatusWarung,
} from "@/app/warung/actions";

const hariAmbil = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

export function TambahWarungForm() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    const form = event.currentTarget;
    const result = await tambahWarung(new FormData(form));
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      form.reset();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input label="Nama warung" name="name" required placeholder="Warung Bu Sari" />
      <Input label="Alamat" name="address" placeholder="Jl. Contoh No. 1" />
      <Input label="Kecamatan" name="kecamatan" placeholder="Tembalang" />
      <div className="flex flex-col gap-1">
        <label htmlFor="pickup_day" className="text-sm font-semibold">
          Hari ambil
        </label>
        <select
          id="pickup_day"
          name="pickup_day"
          defaultValue=""
          className="h-10 rounded-lg border border-border bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-secondary"
        >
          <option value="">Belum ditentukan</option>
          {hariAmbil.map((hari, index) => (
            <option key={hari} value={index}>
              {hari}
            </option>
          ))}
        </select>
      </div>
      {error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={loading}>
        {loading ? "Menyimpan..." : "Tambah warung"}
      </Button>
    </form>
  );
}

export function StatusWarungButton({
  warungId,
  isActive,
}: {
  warungId: string;
  isActive: boolean;
}) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    await ubahStatusWarung(warungId, !isActive);
    setLoading(false);
  }

  return (
    <Button
      variant="secondary"
      disabled={loading}
      onClick={handleClick}
    >
      {isActive ? "Nonaktifkan" : "Aktifkan"}
    </Button>
  );
}

export function BuatMitraForm({ warungId }: { warungId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [sukses, setSukses] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSukses(false);
    const form = event.currentTarget;
    const result = await buatAkunMitra(new FormData(form));
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      form.reset();
      setSukses(true);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
      <input type="hidden" name="warung_id" value={warungId} />
      <Input label="Nama mitra" name="full_name" required />
      <Input label="Email mitra" name="email" type="email" required />
      <Input
        label="Kata sandi awal"
        name="password"
        type="password"
        required
        helperText="Minimal 8 karakter, sampaikan ke mitra secara langsung."
      />
      {error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      ) : null}
      {sukses ? (
        <p className="text-sm font-semibold">Akun mitra berhasil dibuat.</p>
      ) : null}
      <Button type="submit" variant="accent" disabled={loading}>
        {loading ? "Membuat akun..." : "Buat akun mitra"}
      </Button>
    </form>
  );
}
