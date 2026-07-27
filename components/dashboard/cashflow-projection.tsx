import { TrendingUp, TrendingDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn, formatCurrency } from "@/lib/utils";

export interface ProjectionHorizon {
  days: 30 | 60 | 90;
  ingresosEstimados: number;
  compromisos: number;
  saldoProyectado: number;
}

export function CashflowProjection({ horizons }: { horizons: ProjectionHorizon[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Proyección de saldo</CardTitle>
        <p className="text-xs text-muted-foreground">
          Estimado según ingresos recientes, vencimientos, cuotas de tarjeta y préstamo.
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-3">
          {horizons.map((h) => (
            <div key={h.days} className="rounded-lg bg-muted/50 p-3 space-y-2">
              <p className="text-xs text-muted-foreground">{h.days} días</p>
              <p
                className={cn(
                  "text-lg font-medium tabular-nums flex items-center gap-1",
                  h.saldoProyectado >= 0 ? "text-success" : "text-destructive",
                )}
              >
                {h.saldoProyectado >= 0 ? (
                  <TrendingUp className="h-4 w-4 shrink-0" />
                ) : (
                  <TrendingDown className="h-4 w-4 shrink-0" />
                )}
                {formatCurrency(h.saldoProyectado)}
              </p>
              <div className="text-xs text-muted-foreground space-y-0.5">
                <p>+ {formatCurrency(h.ingresosEstimados)} ingresos est.</p>
                <p>- {formatCurrency(h.compromisos)} compromisos</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
