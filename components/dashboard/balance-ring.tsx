import { formatCurrency } from "@/lib/utils";

export function BalanceRing({
  ingresos,
  gastos,
  label = "Balance del mes",
}: {
  ingresos: number;
  gastos: number;
  label?: string;
}) {
  const total = ingresos + gastos;
  const gastosPct = total > 0 ? gastos / total : 0;
  const balance = ingresos - gastos;

  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const segments = 60;
  const dash = circumference / segments;
  const gapRatio = 0.35;

  return (
    <div className="flex flex-col items-center py-2">
      <div className="relative h-[190px] w-[190px]">
        <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
          {Array.from({ length: segments }).map((_, i) => {
            const filled = i / segments < gastosPct;
            return (
              <circle
                key={i}
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke={filled ? "var(--chart-1)" : "var(--border)"}
                strokeWidth={10}
                strokeDasharray={`${dash * (1 - gapRatio)} ${circumference / segments}`}
                strokeDashoffset={-i * dash}
                strokeLinecap="round"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className={`text-xl font-medium tabular-nums ${balance >= 0 ? "text-success" : "text-destructive"}`}>
            {formatCurrency(balance)}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4 mt-2 text-xs">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-border" /> Ingresos
        </span>
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <span className="h-2 w-2 rounded-full" style={{ background: "var(--chart-1)" }} /> Gastos
        </span>
      </div>
    </div>
  );
}
