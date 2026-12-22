"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import {
  tambahProduk,
  tambahTarif,
  ubahHargaProduk,
  ubahStatusProduk,
  type ActionResult,
} from "@/app/harga/actions";

function useActionForm(action: (formData: FormData) => Promise<ActionResult>) {
  const [error, setError] = useState<string | null>(null);
  const [sukses, setSukses] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSukses(false);
    const form = event.currentTarget;
    const result = await action(new FormData(form));
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      setSukses(true);
    }
    return result;
  }

  return { error, sukses, loading, handleSubmit };
}

function PesanForm({
  error,
  sukses,
  teksSukses,
}: {
  error: string | null;
  sukses: boolean;
  teksSukses: string;
}) {
  return (
    <>
      {error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      ) : null}
      {sukses ? (
        <p className="text-sm font-semibold">{teksSukses}</p>
      ) : null}
    </>
  );
}

export function TambahTarifForm({ hariIni }: { hariIni: string }) {
  const { error, sukses, loading, handleSubmit } = useActionForm(tambahTarif);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="grade" className="text-sm font-semibold">
          Mutu
        </label>
        <select
          id="grade"
          name="grade"
          defaultValue="A"
          className="h-10 rounded-lg border border-border bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-secondary"
        >
          <option value="A">A</option>
          <option value="B">B</option>
          <option value="C">C</option>
        </select>
      </div>
      <Input
        label="Tarif per liter (Rp)"
        name="value_per_liter_rp"
        type="number"
        min={0}
        step={1}
        required
        placeholder="4500"
        helperText="Bilangan bulat rupiah, tanpa titik atau koma."
      />
      <Input
        label="Berlaku mulai"
        name="effective_from"
        type="date"
        required
        defaultValue={hariIni}
        helperText="Tarif lama tidak diubah; tarif baru berlaku dari tanggal ini."
      />
      <PesanForm error={error} sukses={sukses} teksSukses="Tarif baru tersimpan." />
      <Button type="submit" disabled={loading}>
        {loading ? "Menyimpan..." : "Tambah tarif"}
      </Button>
    </form>
  );
}

export function TambahProdukForm() {
  const { error, sukses, loading, handleSubmit } = useActionForm(
    async (formData) => {
      const result = await tambahProduk(formData);
      return result;
    },
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    const result = await handleSubmit(event);
    if (!result.error) form.reset();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Input label="Nama produk" name="name" required placeholder="Beras" />
      <Input label="Satuan" name="unit" required placeholder="kg" />
      <Input
        label="Harga (Rp)"
        name="price_rp"
        type="number"
        min={0}
        step={1}
        required
        placeholder="15000"
        helperText="Bilangan bulat rupiah, tanpa titik atau koma."
      />
      <PesanForm error={error} sukses={sukses} teksSukses="Produk tersimpan." />
      <Button type="submit" disabled={loading}>
        {loading ? "Menyimpan..." : "Tambah produk"}
      </Button>
    </form>
  );
}

export function UbahHargaProdukForm({
  productId,
  hargaSekarang,
}: {
  productId: string;
  hargaSekarang: number;
}) {
  const { error, sukses, loading, handleSubmit } =
    useActionForm(ubahHargaProduk);

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 flex flex-wrap items-end gap-3"
    >
      <input type="hidden" name="product_id" value={productId} />
      <div className="min-w-40 flex-1">
        <Input
          label="Harga baru (Rp)"
          name="price_rp"
          type="number"
          min={0}
          step={1}
          required
          defaultValue={hargaSekarang}
        />
      </div>
      <Button type="submit" variant="secondary" disabled={loading}>
        {loading ? "Menyimpan..." : "Ubah harga"}
      </Button>
      <div className="w-full">
        <PesanForm
          error={error}
          sukses={sukses}
          teksSukses="Harga produk diperbarui."
        />
      </div>
    </form>
  );
}

export function StatusProdukButton({
  productId,
  isActive,
}: {
  productId: string;
  isActive: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    setError(null);
    const result = await ubahStatusProduk(productId, !isActive);
    setLoading(false);
    if (result.error) setError(result.error);
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <Button variant="secondary" disabled={loading} onClick={handleClick}>
        {isActive ? "Nonaktifkan" : "Aktifkan"}
      </Button>
      {error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
