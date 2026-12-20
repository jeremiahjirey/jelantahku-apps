interface LiterTextProps {
  liters: number;
  className?: string;
}

export function LiterText({ liters, className = "" }: LiterTextProps) {
  const formatted = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(liters);

  return <span className={`tabular-nums ${className}`}>{formatted} L</span>;
}
