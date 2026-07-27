import { TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { MetricCard } from "@/components/dashboard/metric-card";
import { EmptyState } from "@/components/shared/empty-state";
import { IncomeFormDialog } from "@/components/incomes/income-form-dialog";
import { IncomeListItem, type IncomeRow } from "@/components/incomes/income-list-item";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils";

export default async function IngresosPage() {
  const { householdId, members } = await getCurrentHousehold();
  if (!householdId) return null;

  const supabase = await createClient();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);

  const { data } = await supabase
    .from("incomes")
    .select("id, source, amount, currency, income_date, user_id, notes")
    .eq("household_id", householdId)
    .order("income_date", { ascending: false })
    .limit(200);

  const incomes = (data ?? []) as IncomeRow[];

  const totalMes = incomes
    .filter((i) => i.income_date >= monthStart && i.income_date <= monthEnd)
    .reduce((s, i) => s + Number(i.amount), 0);

  const byMember = new Map<string, number>();
  incomes
    .filter((i) => i.income_date >= monthStart && i.income_date <= monthEnd)
    .forEach((i) => {
      const name = members.find((m) => m.user_id === i.user_id)?.display_name ?? "Sin asignar";
      byMember.set(name, (byMember.get(name) ?? 0) + Number(i.amount));
    });

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium">Ingresos</h1>
          <p className="text-sm text-muted-foreground">
            Sueldos y otros ingresos del hogar, identificados por quién los generó.
          </p>
        </div>
        <IncomeFormDialog members={members} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <MetricCard label="Total del mes" value={formatCurrency(totalMes)} tone="success" />
        {Array.from(byMember.entries()).map(([name, total]) => (
          <MetricCard key={name} label={name} value={formatCurrency(total)} />
        ))}
      </div>

      <Card className="overflow-hidden">
        {incomes.length === 0 ? (
          <EmptyState
            icon={TrendingUp}
            title="Todavía no cargaste ingresos"
            description="Registrá sueldos u otros ingresos, identificando quién los generó."
          />
        ) : (
          <div className="divide-y divide-border">
            {incomes.map((income) => (
              <IncomeListItem key={income.id} income={income} members={members} />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
