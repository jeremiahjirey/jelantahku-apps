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
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    redirect("/login?error=bukan-admin");
  }

  return profile as AdminProfile;
}
