import { Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

export interface PersonExpenseSummary {
  userId: string;
  name: string;
  total: number;
  concepts: string[];
}

export function ExpensesByPerson({
  people,
  sharedTotal = 0,
}: {
  people: PersonExpenseSummary[];
  sharedTotal?: number;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-4 w-4" /> Gastos por persona
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Solo lo marcado como pago individual en la planilla. Lo pagado en conjunto se muestra aparte.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {people.length === 0 && sharedTotal === 0 ? (
          <p className="text-sm text-muted-foreground">
            Todavía no hay gastos marcados este mes.
          </p>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 gap-3">
              {people.map((person) => (
                <div key={person.userId} className="rounded-lg bg-muted/50 p-4 space-y-2">
                  <p className="text-sm font-medium">{person.name}</p>
                  <ul className="space-y-1">
                    {person.concepts.slice(0, 5).map((c, idx) => (
                      <li key={idx} className="text-xs text-muted-foreground truncate">
                        {c}
                      </li>
                    ))}
                    {person.concepts.length > 5 && (
                      <li className="text-xs text-muted-foreground">
                        +{person.concepts.length - 5} más
                      </li>
                    )}
                  </ul>
                  <div className="pt-2 border-t border-border flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Total</span>
                    <span className="text-base font-medium tabular-nums">
                      {formatCurrency(person.total)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            {sharedTotal > 0 && (
              <div className="flex items-center justify-between rounded-lg bg-muted/30 px-4 py-2.5 text-sm">
                <span className="text-muted-foreground">Pagado en conjunto (no se le asigna a nadie)</span>
                <span className="font-medium tabular-nums">{formatCurrency(sharedTotal)}</span>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
