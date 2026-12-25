"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export interface ActionResult {
  error: string | null;
  pesan?: string;
}

const MUTU_VALID = ["A", "B", "C", "ditolak"] as const;
type MutuFinal = (typeof MUTU_VALID)[number];

function parseLiter(raw: FormDataEntryValue | null): number | null {
  // Terima koma desimal Indonesia ("10,50") maupun titik ("10.50").
  const teks = String(raw ?? "").trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(teks)) return null;
  const nilai = Number(teks);
  return Number.isFinite(nilai) ? nilai : null;
}

/**
 * B-09 Input hasil ambil: simpan liter timbangan admin, liter diterima,
 * mutu final, foto, dan catatan penolakan ke baris ambil yang belum
 * terverifikasi, lalu tandai jerikennya "diambil".
 *
 * Sengaja TIDAK menghitung hak warung / menulis warung_ledger dan TIDAK
 * mengubah status setoran: itu tugas finalize_pickup_line (B-04) yang
 * menunggu keputusan K1/K3/K9. Draf ini hanya menangkap hasil ambil
 * supaya B-10 rekonsiliasi punya data selisih.
 */
export async function verifikasiBarisAmbil(
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();

  const lineId = String(formData.get("pickup_line_id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(lineId)) {
    return { error: "Baris ambil tidak valid." };
  }

  const literAdmin = parseLiter(formData.get("liters_admin"));
  const literDiterima = parseLiter(formData.get("liters_accepted"));
  if (literAdmin === null || literAdmin <= 0) {
    return { error: "Liter timbangan admin wajib diisi dan lebih dari 0." };
  }
  if (literDiterima === null || literDiterima < 0) {
    return { error: "Liter diterima wajib diisi (0 bila ditolak semua)." };
  }
  if (literDiterima > literAdmin) {
    return {
      error: "Liter diterima tidak boleh melebihi liter timbangan admin.",
    };
  }

  const mutu = String(formData.get("grade_final") ?? "") as MutuFinal;
  if (!MUTU_VALID.includes(mutu)) {
    return { error: "Mutu final wajib dipilih." };
  }
  if (mutu === "ditolak" && literDiterima !== 0) {
    return { error: "Mutu ditolak berarti liter diterima harus 0." };
  }
  if (mutu !== "ditolak" && literDiterima === 0) {
    return {
      error: "Liter diterima 0 hanya untuk mutu ditolak; periksa kembali.",
    };
  }

  const catatan = String(formData.get("note") ?? "").trim();
  if ((mutu === "ditolak" || literDiterima < literAdmin) && !catatan) {
    return {
      error:
        "Catatan wajib diisi bila ada penolakan atau liter diterima kurang dari timbangan admin.",
    };
  }

  // Pastikan baris ada dan belum terverifikasi (anti verifikasi ganda).
  const { data: line, error: lineError } = await supabase
    .from("pickup_lines")
    .select("id, batch_id, liters_warung, verified_at")
    .eq("id", lineId)
    .single();
  if (lineError || !line) {
    return { error: "Baris ambil tidak ditemukan." };
  }
  if (line.verified_at) {
    return { error: "Jeriken ini sudah terverifikasi sebelumnya." };
  }

  // Foto wajib sudah diunggah langsung dari browser ke bucket privat
  // foto-ambil (menghindari relay berkas besar lewat server action).
  const photoPath = String(formData.get("photo_path") ?? "");
  if (!photoPath.startsWith(`${lineId}/`)) {
    return { error: "Foto hasil ambil wajib diisi." };
  }

  const { data: updated, error: updateError } = await supabase
    .from("pickup_lines")
    .update({
      liters_admin: literAdmin,
      liters_accepted: literDiterima,
      grade_final: mutu,
      note: catatan || null,
      photo_path: photoPath,
      verified_at: new Date().toISOString(),
    })
    .eq("id", lineId)
    .is("verified_at", null)
    .select("id");
  if (updateError) {
    return { error: `Hasil ambil gagal disimpan: ${updateError.message}` };
  }
  if (!updated || updated.length === 0) {
    return { error: "Jeriken ini sudah terverifikasi sebelumnya." };
  }

  const { error: batchError } = await supabase
    .from("batches")
    .update({ status: "diambil" })
    .eq("id", line.batch_id);
  if (batchError) {
    return {
      error: `Hasil tersimpan, tetapi status jeriken gagal diubah: ${batchError.message}`,
    };
  }

  revalidatePath("/verifikasi");
  const selisih = Number((literAdmin - Number(line.liters_warung)).toFixed(2));
  return {
    error: null,
    pesan: `Terverifikasi: timbangan admin ${literAdmin.toLocaleString("id-ID")} L, diterima ${literDiterima.toLocaleString("id-ID")} L, mutu ${mutu}, selisih terhadap catatan warung ${selisih.toLocaleString("id-ID")} L.`,
  };
}

/**
 * B-04: hitung hak warung dari baris terverifikasi lewat fungsi server
 * hitung_hak_warung (migration 20261223113000). Uang hanya ditulis
 * fungsi database, bukan klien.
 */
export async function hitungHakWarung(
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();
  const lineId = String(formData.get("pickup_line_id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(lineId)) {
    return { error: "Baris ambil tidak valid." };
  }
  const { data, error } = await supabase.rpc("hitung_hak_warung", {
    p_pickup_line_id: lineId,
  });
  if (error) {
    return { error: `Hak warung gagal dihitung: ${error.message}` };
  }
  const hasil = Array.isArray(data) ? data[0] : data;
  const amount = Number(hasil?.amount_rp ?? 0);
  revalidatePath("/verifikasi");
  return {
    error: null,
    pesan: `Hak warung tercatat Rp${amount.toLocaleString("id-ID")}${hasil?.over_tolerance ? " (selisih melewati toleransi, ada potongan)" : ""}.`,
  };
}
