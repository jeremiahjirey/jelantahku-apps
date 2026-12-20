// Tipe data bersama JelantahKu — sumber: docs/spesifikasi.md dan DESIGN.md.
// Nama tabel, kolom, dan enum mengikuti skema Supabase persis.

export type UserRole = "penyetor" | "mitra" | "admin";
export type GradeMutu = "A" | "B" | "C" | "ditolak";
export type DepositGrade = Exclude<GradeMutu, "ditolak">;
export type DepositStatus =
  | "dicatat"
  | "dalam_jeriken"
  | "diambil"
  | "terverifikasi";
export type BatchStatus = "terbuka" | "tersegel" | "diambil";
export type LedgerType =
  | "klaim_setoran"
  | "fee_jasa"
  | "potongan_selisih"
  | "pembayaran"
  | "penyesuaian";
export type PickupStatus = "terjadwal" | "berjalan" | "selesai";

export interface Warung {
  id: string;
  name: string;
  address: string | null;
  kecamatan: string | null;
  lat: number | null;
  lng: number | null;
  /** 0 = Minggu, zona waktu Asia/Jakarta. */
  pickup_day: number | null;
  is_active: boolean;
  created_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  warung_id: string | null;
  created_at: string;
}

export interface Depositor {
  id: string;
  /** Selalu format +62..., hasil normalizePhone. */
  phone: string;
  full_name: string | null;
  user_id: string | null;
  created_by: string | null;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  unit: string;
  price_rp: number;
  is_active: boolean;
}

export interface Rate {
  id: string;
  grade: DepositGrade;
  value_per_liter_rp: number;
  effective_from: string;
  created_by: string | null;
}

export interface Batch {
  id: string;
  warung_id: string;
  seal_no: string | null;
  status: BatchStatus;
  opened_at: string;
  sealed_at: string | null;
}

export interface Deposit {
  id: string;
  client_uuid: string;
  warung_id: string;
  depositor_id: string;
  batch_id: string | null;
  liters: number;
  grade_warung: DepositGrade;
  rate_per_liter_rp: number;
  value_rp: number;
  photo_path: string | null;
  status: DepositStatus;
  recorded_by: string;
  recorded_at: string;
}

export interface DepositItem {
  id: string;
  deposit_id: string;
  product_id: string;
  qty: number;
  unit_price_rp: number;
  subtotal_rp: number;
}

export interface DepositorLedgerEntry {
  id: number;
  depositor_id: string;
  deposit_id: string | null;
  amount_rp: number;
  note: string | null;
  created_at: string;
}

export interface Pickup {
  id: string;
  scheduled_on: string;
  status: PickupStatus;
  admin_id: string | null;
}

export interface PickupLine {
  id: string;
  pickup_id: string;
  batch_id: string;
  liters_warung: number;
  liters_admin: number | null;
  liters_accepted: number | null;
  grade_final: GradeMutu | null;
  note: string | null;
  photo_path: string | null;
  verified_at: string | null;
}

export interface WarungLedgerEntry {
  id: number;
  warung_id: string;
  type: LedgerType;
  amount_rp: number;
  pickup_line_id: string | null;
  note: string | null;
  created_by: string | null;
  created_at: string;
}

export interface AppSetting {
  key: string;
  value: number;
}
