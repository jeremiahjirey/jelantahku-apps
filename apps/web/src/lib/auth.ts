import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface AdminProfile {
  id: string;
  full_name: string;
  role: "admin";
}

/** Hanya peran admin yang boleh masuk dashboard. */
export async function requireAdmin(): Promise<AdminProfile> {
  const supabase = await createClient();
  // getClaims memverifikasi JWT secara lokal (JWKS ter-cache), lebih cepat
  // daripada getUser yang selalu memanggil server Auth setiap navigasi.
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (!userId) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", userId)
    .single();

  if (!profile || profile.role !== "admin") {
    redirect("/login?error=bukan-admin");
  }

  return profile as AdminProfile;
}
