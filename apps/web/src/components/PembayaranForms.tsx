"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { bayarWarung, type ActionResult } from "@/app/pembayaran/actions";

export function BayarForm({
  warungId,
  sisaRp,
}: {
  warungId: string;
  sisaRp: number;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setPesan(null);
    const result: ActionResult = await bayarWarung(
      new FormData(event.currentTarget),
    );
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      setPesan(result.pesan ?? "Pembayaran tercatat.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
      <input type="hidden" name="warung_id" value={warungId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Jumlah pembayaran (Rp)"
          name="amount_rp"
          inputMode="numeric"
          required
          defaultValue={String(sisaRp)}
          helperText={`Terisi sisa hak Rp${sisaRp.toLocaleString("id-ID")}; boleh dibayar sebagian untuk manajemen keuangan internal, tidak boleh melebihi sisa.`}
        />
        <Input
          label="Catatan"
          name="note"
          placeholder="Misalnya tunai / transfer"
          helperText="Opsional; tersimpan di entri ledger pembayaran."
        />
      </div>
      {error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      ) : null}
      {pesan ? <p className="text-sm font-semibold">{pesan}</p> : null}
      <div>
        <Button type="submit" disabled={loading}>
          {loading ? "Mencatat..." : "Catat pembayaran"}
        </Button>
      </div>
    </form>
  );
}
