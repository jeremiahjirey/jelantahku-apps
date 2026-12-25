"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export interface ActionResult {
  error: string | null;
  pesan?: string;
}

/**
 * Buat jadwal ambil untuk satu tanggal: semua jeriken tersegel milik
 * warung aktif yang hari ambilnya sama dengan hari tanggal itu dan belum
 * masuk jadwal mana pun menjadi baris ambil.
 */
export async function buatJadwal(formData: FormData): Promise<ActionResult> {
  const admin = await requireAdmin();
  const supabase = await createClient();

  const tanggal = String(formData.get("scheduled_on") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
    return { error: "Tanggal jadwal wajib diisi." };
  }
  const [tahun, bulan, hariTanggal] = tanggal.split("-").map(Number);
  const hari = new Date(Date.UTC(tahun, bulan - 1, hariTanggal)).getUTCDay();

  const { data: warungs, error: warungError } = await supabase
    .from("warungs")
    .select("id, name")
    .eq("is_active", true)
    .eq("pickup_day", hari);

  if (warungError) {
    return { error: `Warung gagal dibaca: ${warungError.message}` };
  }
  if (!warungs || warungs.length === 0) {
    return { error: "Tidak ada warung aktif dengan hari ambil pada tanggal itu." };
  }

  const { data: batches, error: batchError } = await supabase
    .from("batches")
    .select("id, warung_id, seal_no")
    .eq("status", "tersegel")
    .in(
      "warung_id",
      warungs.map((warung) => warung.id),
    );

  if (batchError) {
    return { error: `Jeriken gagal dibaca: ${batchError.message}` };
  }
  if (!batches || batches.length === 0) {
    return {
      error:
        "Belum ada jeriken tersegel dari warung hari itu. Jeriken tersegel dibuat mitra lewat aplikasi mobile.",
    };
  }

  const { data: existingLines } = await supabase
    .from("pickup_lines")
    .select("batch_id")
    .in(
      "batch_id",
      batches.map((batch) => batch.id),
    );
  const sudahTerjadwal = new Set(
    (existingLines ?? []).map((line) => line.batch_id),
  );
  const batchesBaru = batches.filter((batch) => !sudahTerjadwal.has(batch.id));

  if (batchesBaru.length === 0) {
    return { error: "Semua jeriken tersegel hari itu sudah masuk jadwal." };
  }

  const { data: deposits, error: depositError } = await supabase
    .from("deposits")
    .select("batch_id, liters")
    .in(
      "batch_id",
      batchesBaru.map((batch) => batch.id),
    );

  if (depositError) {
    return { error: `Setoran gagal dibaca: ${depositError.message}` };
  }

  const literPerBatch = new Map<string, number>();
  for (const deposit of deposits ?? []) {
    if (!deposit.batch_id) continue;
    literPerBatch.set(
      deposit.batch_id,
      (literPerBatch.get(deposit.batch_id) ?? 0) + Number(deposit.liters),
    );
  }

  const { data: pickup, error: pickupError } = await supabase
    .from("pickups")
    .insert({ scheduled_on: tanggal, admin_id: admin.id })
    .select("id")
    .single();

  if (pickupError || !pickup) {
    return {
      error: `Jadwal gagal dibuat: ${pickupError?.message ?? "tidak diketahui"}`,
    };
  }

  const { error: lineError } = await supabase.from("pickup_lines").insert(
    batchesBaru.map((batch) => ({
      pickup_id: pickup.id,
      batch_id: batch.id,
      liters_warung: Number((literPerBatch.get(batch.id) ?? 0).toFixed(2)),
    })),
  );

  if (lineError) {
    return { error: `Baris ambil gagal dibuat: ${lineError.message}` };
  }

  revalidatePath("/jadwal-ambil");
  revalidatePath("/");
  return {
    error: null,
    pesan: `Jadwal ${tanggal} dibuat dengan ${batchesBaru.length} jeriken.`,
  };
}

/** K12: catat biaya satu perjalanan ambil untuk laporan. */
export async function catatBiayaAmbil(
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();
  const pickupId = String(formData.get("pickup_id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(pickupId)) {
    return { error: "Jadwal ambil tidak valid." };
  }
  const teks = String(formData.get("pickup_cost_rp") ?? "").replace(/[^0-9]/g, "");
  const biaya = Number(teks);
  if (!teks || !Number.isSafeInteger(biaya) || biaya < 0) {
    return { error: "Biaya perjalanan wajib diisi dalam rupiah." };
  }
  const { error } = await supabase
    .from("pickups")
    .update({ pickup_cost_rp: biaya })
    .eq("id", pickupId);
  if (error) {
    return { error: `Biaya perjalanan gagal disimpan: ${error.message}` };
  }
  revalidatePath("/jadwal-ambil");
  revalidatePath("/laporan");
  return { error: null, pesan: `Biaya perjalanan Rp${biaya.toLocaleString("id-ID")} tercatat.` };
}
