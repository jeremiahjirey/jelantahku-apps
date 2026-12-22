"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export interface ActionResult {
  error: string | null;
}

const mutuValid = ["A", "B", "C"] as const;

function parseRupiah(raw: FormDataEntryValue | null): number | null {
  const text = String(raw ?? "").trim();
  if (!/^\d+$/.test(text)) return null;
  const value = Number(text);
  return Number.isSafeInteger(value) ? value : null;
}

function parseTanggal(raw: FormDataEntryValue | null): string | null {
  const text = String(raw ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const date = new Date(`${text}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== text
    ? null
    : text;
}

/**
 * Tarif baru selalu baris baru dengan effective_from sendiri.
 * Baris lama tidak pernah diubah, supaya catatan transaksi lama
 * yang menyalin tarifnya tetap bisa ditelusuri (B-06).
 */
export async function tambahTarif(
  formData: FormData,
): Promise<ActionResult> {
  const admin = await requireAdmin();
  const supabase = await createClient();

  const grade = String(formData.get("grade") ?? "");
  const valuePerLiterRp = parseRupiah(formData.get("value_per_liter_rp"));
  const effectiveFrom = parseTanggal(formData.get("effective_from"));

  if (!mutuValid.includes(grade as (typeof mutuValid)[number])) {
    return { error: "Mutu harus A, B, atau C." };
  }
  if (valuePerLiterRp === null) {
    return { error: "Tarif per liter harus bilangan bulat rupiah, tanpa titik atau koma." };
  }
  if (!effectiveFrom) {
    return { error: "Tanggal berlaku wajib diisi dengan tanggal yang valid." };
  }

  const { error } = await supabase.from("rates").insert({
    grade,
    value_per_liter_rp: valuePerLiterRp,
    effective_from: effectiveFrom,
    created_by: admin.id,
  });

  if (error) {
    return {
      error:
        error.code === "23505"
          ? `Tarif mutu ${grade} untuk tanggal ${effectiveFrom} sudah ada. Pilih tanggal berlaku lain; tarif lama tidak diubah.`
          : `Tarif gagal ditambah: ${error.message}`,
    };
  }

  revalidatePath("/harga");
  return { error: null };
}

export async function tambahProduk(
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();

  const name = String(formData.get("name") ?? "").trim();
  const unit = String(formData.get("unit") ?? "").trim();
  const priceRp = parseRupiah(formData.get("price_rp"));

  if (!name || !unit) {
    return { error: "Nama produk dan satuan wajib diisi." };
  }
  if (priceRp === null) {
    return { error: "Harga produk harus bilangan bulat rupiah, tanpa titik atau koma." };
  }

  const { error } = await supabase.from("products").insert({
    name,
    unit,
    price_rp: priceRp,
  });

  if (error) {
    return { error: `Produk gagal ditambah: ${error.message}` };
  }

  revalidatePath("/harga");
  return { error: null };
}

export async function ubahHargaProduk(
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();

  const productId = String(formData.get("product_id") ?? "");
  const priceRp = parseRupiah(formData.get("price_rp"));

  if (!productId) {
    return { error: "Produk tidak ditemukan." };
  }
  if (priceRp === null) {
    return { error: "Harga produk harus bilangan bulat rupiah, tanpa titik atau koma." };
  }

  // Harga di deposit_items adalah salinan saat transaksi, jadi mengubah
  // harga produk di sini tidak mengubah catatan lama.
  const { error } = await supabase
    .from("products")
    .update({ price_rp: priceRp })
    .eq("id", productId);

  if (error) {
    return { error: `Harga produk gagal diubah: ${error.message}` };
  }

  revalidatePath("/harga");
  return { error: null };
}

export async function ubahStatusProduk(
  productId: string,
  isActive: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase
    .from("products")
    .update({ is_active: isActive })
    .eq("id", productId);

  if (error) {
    return { error: `Status produk gagal diubah: ${error.message}` };
  }

  revalidatePath("/harga");
  return { error: null };
}
