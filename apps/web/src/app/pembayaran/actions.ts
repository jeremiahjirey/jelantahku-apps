"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export interface ActionResult {
  error: string | null;
  pesan?: string;
}

/**
 * B-11 Pembayaran warung: catat pembayaran hak warung lewat fungsi
 * server record_payment (migration 20261223120000). Uang hanya
 * ditulis fungsi database sebagai entri ledger negatif, bukan klien;
 * fungsi itu menolak pembayaran yang melebihi sisa hak.
 */
export async function bayarWarung(
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();

  const warungId = String(formData.get("warung_id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(warungId)) {
    return { error: "Warung tidak valid." };
  }

  // Terima "63000", "63.000", maupun "Rp63.000".
  const teksJumlah = String(formData.get("amount_rp") ?? "")
    .trim()
    .replace(/^rp\s*/i, "")
    .replace(/\./g, "");
  if (!/^\d+$/.test(teksJumlah)) {
    return { error: "Jumlah pembayaran wajib berupa angka rupiah utuh." };
  }
  const jumlah = Number(teksJumlah);
  if (!Number.isSafeInteger(jumlah) || jumlah <= 0) {
    return { error: "Jumlah pembayaran harus lebih dari 0." };
  }

  const catatan = String(formData.get("note") ?? "").trim();

  const { error } = await supabase.rpc("record_payment", {
    p_warung_id: warungId,
    p_amount_rp: jumlah,
    p_note: catatan || null,
  });
  if (error) {
    return { error: `Pembayaran gagal dicatat: ${error.message}` };
  }

  revalidatePath("/pembayaran");
  revalidatePath("/");
  return {
    error: null,
    pesan: `Pembayaran Rp${jumlah.toLocaleString("id-ID")} tercatat sebagai entri negatif.`,
  };
}
