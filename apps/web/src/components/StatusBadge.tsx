export type DepositStatus =
  | "dicatat"
  | "dalam_jeriken"
  | "diambil"
  | "terverifikasi"
  | "ditolak";

const labelStatus: Record<DepositStatus, string> = {
  dicatat: "Dicatat",
  dalam_jeriken: "Dalam jeriken",
  diambil: "Diambil",
  terverifikasi: "Terverifikasi",
  ditolak: "Ditolak",
};

const kelasStatus: Record<DepositStatus, string> = {
  dicatat: "border border-border bg-background text-primary",
  dalam_jeriken: "bg-accent text-primary",
  diambil: "bg-primary text-white",
  terverifikasi: "bg-secondary text-primary",
  ditolak: "bg-danger text-white",
};

export function StatusBadge({ status }: { status: DepositStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${kelasStatus[status]}`}
    >
      {labelStatus[status]}
    </span>
  );
}
