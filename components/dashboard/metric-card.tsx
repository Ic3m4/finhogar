import type { LucideIcon } from "lucide-react";
import { ArrowUp, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function MetricCard({
  label,
  value,
  icon: Icon,
  tone = "default",
  deltaPct,
  deltaGoodDirection = "up",
}: {
  label: string;
  value: string;
  icon?: LucideIcon;
  tone?: "default" | "success" | "warning" | "destructive";
  deltaPct?: number | null;
  deltaGoodDirection?: "up" | "down";
}) {
  const hasDelta = deltaPct !== undefined && deltaPct !== null && isFinite(deltaPct);
  const isPositiveChange = hasDelta && deltaPct! >= 0;
  const isGood = hasDelta && (deltaGoodDirection === "up" ? isPositiveChange : !isPositiveChange);

  return (
    <div className="rounded-xl bg-muted/60 p-4">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-muted-foreground">{label}</p>
        {Icon && <Icon className="h-3.5 w-3.5 text-muted-foreground" />}
      </div>
      <p
        className={cn(
          "text-xl font-medium tabular-nums",
          tone === "success" && "text-success",
          tone === "warning" && "text-warning",
          tone === "destructive" && "text-destructive",
        )}
      >
        {value}
      </p>
      {hasDelta && (
        <p className={cn("mt-1 flex items-center gap-0.5 text-xs", isGood ? "text-success" : "text-destructive")}>
          {isPositiveChange ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
          {Math.abs(deltaPct!).toFixed(1)}% vs. mes anterior
        </p>
      )}
    </div>
  );
}
