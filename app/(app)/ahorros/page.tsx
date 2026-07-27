import { PiggyBank } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { ContributionFormDialog } from "@/components/savings/savings-form-dialogs";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate, MONTHS_ES } from "@/lib/utils";

export default async function AhorrosPage() {
  const { householdId } = await getCurrentHousehold();
  if (!householdId) return null;

  const supabase = await createClient();
  const { data: goals } = await supabase
    .from("savings_goals")
    .select("id, name, currency, savings_contributions(amount, contribution_date)")
    .eq("household_id", householdId);

  type Contribution = { amount: number; contribution_date: string };
  type GoalRaw = { id: string; name: string; savings_contributions: Contribution[] };
  const goalsTyped = (goals ?? []) as unknown as GoalRaw[];
  const allContributions: Contribution[] = goalsTyped.flatMap((g) => g.savings_contributions ?? []);

  const year = new Date().getFullYear();
  const totalsByMonth = MONTHS_ES.map((month, idx) => {
    const total = allContributions
      .filter((c) => {
        const d = new Date(c.contribution_date);
        return d.getFullYear() === year && d.getMonth() === idx;
      })
      .reduce((s, c) => s + Number(c.amount), 0);
    return { month, total };
  });

  const totalAnual = allContributions
    .filter((c) => new Date(c.contribution_date).getFullYear() === year)
    .reduce((s, c) => s + Number(c.amount), 0);

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium">Ahorros {year}</h1>
          <p className="text-sm text-muted-foreground">
            Total ahorrado en el año: <span className="font-medium text-foreground">{formatCurrency(totalAnual)}</span>
          </p>
        </div>
        {goalsTyped.length > 0 ? (
          <ContributionFormDialog goals={goalsTyped.map((g) => ({ id: g.id, name: g.name }))} />
        ) : (
          <Button size="sm" asChild>
            <Link href="/objetivos">Creá un objetivo primero</Link>
          </Button>
        )}
      </div>

      {allContributions.length === 0 ? (
        <Card><EmptyState icon={PiggyBank} title="Todavía no hay aportes registrados" description="Los aportes que cargues en Objetivos van a aparecer acá agrupados por mes." /></Card>
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-muted-foreground">
                <th className="px-4 py-2.5 font-medium">Mes</th>
                <th className="px-4 py-2.5 font-medium text-right">Total aportado</th>
              </tr>
            </thead>
            <tbody>
              {totalsByMonth.map((row) => (
                <tr key={row.month} className="border-b border-border last:border-0">
                  <td className="px-4 py-2 capitalize">{row.month.toLowerCase()}</td>
                  <td className="px-4 py-2 text-right tabular-nums">
                    {row.total > 0 ? formatCurrency(row.total) : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <p className="text-xs text-muted-foreground">
        Última actualización: {formatDate(new Date())}
      </p>
    </div>
  );
}
