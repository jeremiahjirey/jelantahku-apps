"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { buatJadwal } from "@/app/jadwal-ambil/actions";

export function BuatJadwalForm() {
  const [error, setError] = useState<string | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setPesan(null);
    const result = await buatJadwal(new FormData(event.currentTarget));
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      setPesan(result.pesan ?? "Jadwal dibuat.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        label="Tanggal ambil"
        name="scheduled_on"
        type="date"
        required
        helperText="Warung aktif dengan hari ambil yang sama dan jeriken tersegelnya otomatis masuk jadwal."
      />
      {error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      ) : null}
      {pesan ? <p className="text-sm font-semibold">{pesan}</p> : null}
      <Button type="submit" disabled={loading}>
        {loading ? "Membuat jadwal..." : "Buat jadwal"}
      </Button>
    </form>
  );
}

export function CetakButton() {
  return (
    <Button variant="secondary" onClick={() => window.print()}>
      Cetak daftar
    </Button>
  );
}
