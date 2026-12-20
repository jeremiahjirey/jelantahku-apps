"use server";

import { createClient as createServiceClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export interface ActionResult {
  error: string | null;
}

export async function tambahWarung(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();

  const name = String(formData.get("name") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const kecamatan = String(formData.get("kecamatan") ?? "").trim();
  const pickupDayRaw = String(formData.get("pickup_day") ?? "");

  if (!name) {
    return { error: "Nama warung wajib diisi." };
  }

  const { error } = await supabase.from("warungs").insert({
    name,
    address: address || null,
    kecamatan: kecamatan || null,
    pickup_day: pickupDayRaw === "" ? null : Number(pickupDayRaw),
  });

  if (error) {
    return { error: `Warung gagal ditambah: ${error.message}` };
  }

  revalidatePath("/warung");
  revalidatePath("/");
  return { error: null };
}

export async function ubahStatusWarung(
  warungId: string,
  isActive: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase
    .from("warungs")
    .update({ is_active: isActive })
    .eq("id", warungId);

  if (error) {
    return { error: `Status warung gagal diubah: ${error.message}` };
  }

  revalidatePath("/warung");
  revalidatePath("/");
  return { error: null };
}

export async function buatAkunMitra(
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    return {
      error:
        "SUPABASE_SERVICE_ROLE_KEY belum diisi di apps/web/.env.local (server saja).",
    };
  }

  const warungId = String(formData.get("warung_id") ?? "");
  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!warungId || !fullName || !email || password.length < 8) {
    return {
      error: "Nama, email, dan kata sandi minimal 8 karakter wajib diisi.",
    };
  }

  const service = createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceRoleKey,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );

  const { data, error: createError } = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (createError || !data.user) {
    return {
      error: `Akun mitra gagal dibuat: ${createError?.message ?? "tidak diketahui"}`,
    };
  }

  const { error: profileError } = await service.from("profiles").insert({
    id: data.user.id,
    full_name: fullName,
    role: "mitra",
    warung_id: warungId,
  });

  if (profileError) {
    return {
      error: `Akun dibuat tapi profil gagal: ${profileError.message}`,
    };
  }

  revalidatePath("/warung");
  return { error: null };
}
