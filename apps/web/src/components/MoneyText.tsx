interface MoneyTextProps {
  valueRp: number;
  className?: string;
}

export function MoneyText({ valueRp, className = "" }: MoneyTextProps) {
  const formatted = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(valueRp);

  return <span className={`tabular-nums ${className}`}>Rp{formatted}</span>;
}
