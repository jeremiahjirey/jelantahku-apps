"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/Input";
import {
  hitungHakWarung,
  verifikasiBarisAmbil,
  type ActionResult,
} from "@/app/verifikasi/actions";

export function VerifikasiForm({
  pickupLineId,
  literWarung,
}: {
  pickupLineId: string;
  literWarung: number;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setPesan(null);

    const formData = new FormData(event.currentTarget);
    const foto = formData.get("photo");
    if (!(foto instanceof File) || foto.size === 0) {
      setLoading(false);
      setError("Foto hasil ambil wajib diisi.");
      return;
    }
    if (!foto.type.startsWith("image/")) {
      setLoading(false);
      setError("Foto harus berupa berkas gambar.");
      return;
    }
    if (foto.size > 5 * 1024 * 1024) {
      setLoading(false);
      setError("Foto maksimal 5 MB.");
      return;
    }

    // Unggah langsung browser -> Supabase Storage, bukan lewat server
    // action, supaya simpan tidak lama untuk foto besar.
    const ekstensi = foto.name.split(".").pop()?.toLowerCase() || "jpg";
    const photoPath = `${pickupLineId}/${Date.now()}.${ekstensi}`;
    const supabase = createClient();
    const { error: uploadError } = await supabase.storage
      .from("foto-ambil")
      .upload(photoPath, foto, { contentType: foto.type });
    if (uploadError) {
      setLoading(false);
      setError(`Foto gagal diunggah: ${uploadError.message}`);
      return;
    }

    formData.delete("photo");
    formData.set("photo_path", photoPath);
    const result: ActionResult = await verifikasiBarisAmbil(formData);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      setPesan(result.pesan ?? "Hasil ambil tersimpan.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <input type="hidden" name="pickup_line_id" value={pickupLineId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Liter timbangan admin"
          name="liters_admin"
          inputMode="decimal"
          required
          placeholder={String(literWarung).replace(".", ",")}
          helperText="Hasil timbang jeriken saat diambil. Koma desimal boleh."
        />
        <Input
          label="Liter diterima"
          name="liters_accepted"
          inputMode="decimal"
          required
          placeholder={String(literWarung).replace(".", ",")}
          helperText="Yang lolos mutu. Isi 0 bila ditolak semua."
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={`grade-${pickupLineId}`} className="text-sm font-semibold">
          Mutu final
        </label>
        <select
          id={`grade-${pickupLineId}`}
          name="grade_final"
          defaultValue="A"
          className="h-10 rounded-lg border border-border bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-secondary"
        >
          <option value="A">A</option>
          <option value="B">B</option>
          <option value="C">C</option>
          <option value="ditolak">Ditolak</option>
        </select>
      </div>
      <Input
        label="Foto hasil ambil"
        name="photo"
        type="file"
        accept="image/*"
        required
        helperText="Wajib; tersimpan di bucket privat foto-ambil, maksimal 5 MB."
      />
      <Input
        label="Catatan"
        name="note"
        placeholder="Wajib bila ditolak atau liter diterima berkurang"
        helperText="Alasan penolakan/pengurangan, misalnya tercampur air."
      />
      {error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      ) : null}
      {pesan ? <p className="text-sm font-semibold">{pesan}</p> : null}
      <Button type="submit" disabled={loading}>
        {loading ? "Menyimpan..." : "Simpan hasil ambil"}
      </Button>
    </form>
  );
}

export function HitungHakForm({ pickupLineId }: { pickupLineId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setPesan(null);
    const result: ActionResult = await hitungHakWarung(
      new FormData(event.currentTarget),
    );
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      setPesan(result.pesan ?? "Hak warung tercatat.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-2 flex flex-col gap-2">
      <input type="hidden" name="pickup_line_id" value={pickupLineId} />
      {error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      ) : null}
      {pesan ? <p className="text-sm font-semibold">{pesan}</p> : null}
      <div>
        <Button type="submit" variant="secondary" disabled={loading}>
          {loading ? "Menghitung..." : "Hitung hak warung"}
        </Button>
      </div>
    </form>
  );
}
