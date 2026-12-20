import { z } from "zod";

// Skema Zod kontrak fungsi server — sumber: DESIGN.md Bagian 2.
// Nilai uang dan saldo hanya ditulis fungsi server; aplikasi mengirim fakta.

export const gradeMutuSchema = z.enum(["A", "B", "C", "ditolak"]);
export const depositGradeSchema = z.enum(["A", "B", "C"]);
export const phoneSchema = z
  .string()
  .regex(/^\+628\d{7,11}$/, "Nomor HP harus format +62... hasil normalizePhone");

export const serverErrorCodeSchema = z.enum([
  "LIMIT_EXCEEDED",
  "INSUFFICIENT_VALUE",
  "DUPLICATE_SEAL",
  "FORBIDDEN",
]);
export type ServerErrorCode = z.infer<typeof serverErrorCodeSchema>;

export const findDepositorInputSchema = z.object({
  p_phone: phoneSchema,
});
export type FindDepositorInput = z.infer<typeof findDepositorInputSchema>;

export const findDepositorOutputSchema = z
  .object({
    id: z.uuid(),
    full_name: z.string().nullable(),
    balance_rp: z.number().int(),
    liters_this_week: z.number().nonnegative(),
    weekly_limit_liters: z.number().positive(),
  })
  .nullable();
export type FindDepositorOutput = z.infer<typeof findDepositorOutputSchema>;

export const recordDepositInputSchema = z.object({
  p_client_uuid: z.uuid(),
  p_phone: phoneSchema,
  p_full_name: z.string().min(1).nullable(),
  p_liters: z.number().positive().max(9999.99),
  p_grade: depositGradeSchema,
  p_photo_path: z.string().min(1),
  p_items: z.array(
    z.object({
      product_id: z.uuid(),
      qty: z.number().int().positive(),
    }),
  ),
});
export type RecordDepositInput = z.infer<typeof recordDepositInputSchema>;

export const recordDepositOutputSchema = z.object({
  deposit_id: z.uuid(),
  value_rp: z.number().int().nonnegative(),
  balance_rp: z.number().int(),
});
export type RecordDepositOutput = z.infer<typeof recordDepositOutputSchema>;

export const sealBatchInputSchema = z.object({
  p_batch_id: z.uuid(),
  p_seal_no: z.string().min(1),
});
export type SealBatchInput = z.infer<typeof sealBatchInputSchema>;

export const sealBatchOutputSchema = z.object({
  batch_id: z.uuid(),
  status: z.enum(["terbuka", "tersegel", "diambil"]),
});
export type SealBatchOutput = z.infer<typeof sealBatchOutputSchema>;

export const finalizePickupLineInputSchema = z.object({
  p_pickup_line_id: z.uuid(),
  p_liters_admin: z.number().nonnegative(),
  p_liters_accepted: z.number().nonnegative(),
  p_grade_final: gradeMutuSchema,
  p_note: z.string().nullable(),
  p_photo_path: z.string().min(1),
});
export type FinalizePickupLineInput = z.infer<
  typeof finalizePickupLineInputSchema
>;

export const finalizePickupLineOutputSchema = z.object({
  amount_rp: z.number().int(),
  over_tolerance: z.boolean(),
});
export type FinalizePickupLineOutput = z.infer<
  typeof finalizePickupLineOutputSchema
>;

export const recordPaymentInputSchema = z.object({
  p_warung_id: z.uuid(),
  p_amount_rp: z.number().int().positive(),
  p_note: z.string().nullable(),
});
export type RecordPaymentInput = z.infer<typeof recordPaymentInputSchema>;

export const recordPaymentOutputSchema = z.object({
  ledger_id: z.number().int(),
});
export type RecordPaymentOutput = z.infer<typeof recordPaymentOutputSchema>;
