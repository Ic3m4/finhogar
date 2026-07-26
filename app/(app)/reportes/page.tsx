import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { MonthlyTrendChart } from "@/components/reports/monthly-trend-chart";
import { ExpensesByCategoryChart } from "@/components/dashboard/expenses-by-category-chart";
import { MetricCard } from "@/components/dashboard/metric-card";
import { getCurrentHousehold, type HouseholdMemberSummary } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate, MONTHS_ES } from "@/lib/utils";

export default async function ReportesPage() {
  const { householdId, members } = await getCurrentHousehold();
  if (!householdId) return null;

  const supabase = await createClient();
  const year = new Date().getFullYear();

  const { data } = await supabase
    .from("expenses")
    .select("id, concept, amount, expense_date, status, is_fixed, responsible_user_id, categories(name)")
    .eq("household_id", householdId)
    .gte("expense_date", `${year}-01-01`)
    .lte("expense_date", `${year}-12-31`);

  type ExpenseRow = {
    id: string;
    concept: string;
    amount: number;
    expense_date: string;
    status: string;
    is_fixed: boolean;
    responsible_user_id: string | null;
    categories: { name: string } | null;
  };
  const expenses = (data ?? []) as unknown as ExpenseRow[];

  const byMonth = MONTHS_ES.map((month, idx) => {
    const total = expenses
      .filter((e) => new Date(e.expense_date).getMonth() === idx)
      .reduce((s, e) => s + Number(e.amount), 0);
    return { month: month.slice(0, 3), total };
  });

  const byCategory = new Map<string, number>();
  expenses.forEach((e) => {
    const cat = e.categories?.name ?? "Sin categoría";
    byCategory.set(cat, (byCategory.get(cat) ?? 0) + Number(e.amount));
  });
  const categoryData = Array.from(byCategory.entries()).map(([category, total]) => ({
    category,
    total,
  }));

  const totalAnual = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalFijo = expenses.filter((e) => e.is_fixed).reduce((s, e) => s + Number(e.amount), 0);
  const totalVariable = totalAnual - totalFijo;
  const pctFijo = totalAnual > 0 ? Math.round((totalFijo / totalAnual) * 100) : 0;

  const mesesConDatos = byMonth.filter((m) => m.total > 0).length || 1;
  const promedioMensual = totalAnual / mesesConDatos;

  const totalPagado = expenses
    .filter((e) => e.status === "pagado")
    .reduce((s, e) => s + Number(e.amount), 0);
  const totalPendiente = expenses
    .filter((e) => e.status !== "pagado")
    .reduce((s, e) => s + Number(e.amount), 0);

  const memberName = (userId: string | null) =>
    (members as HouseholdMemberSummary[]).find((m) => m.user_id === userId)?.display_name ??
    "Sin asignar";

  const byMember = new Map<string, number>();
  expenses.forEach((e) => {
    const name = memberName(e.responsible_user_id);
    byMember.set(name, (byMember.get(name) ?? 0) + Number(e.amount));
  });
  const memberData = Array.from(byMember.entries()).map(([category, total]) => ({
    category,
    total,
  }));

  const topExpenses = [...expenses].sort((a, b) => Number(b.amount) - Number(a.amount)).slice(0, 5);

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div>
        <h1 className="text-lg font-medium">Reportes {year}</h1>
        <p className="text-sm text-muted-foreground">
          Total gastado en el año: <span className="font-medium text-foreground">{formatCurrency(totalAnual)}</span>
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Total anual" value={formatCurrency(totalAnual)} />
        <MetricCard label="Promedio mensual" value={formatCurrency(promedioMensual)} />
        <MetricCard label="Gastos fijos" value={formatCurrency(totalFijo)} tone="warning" />
        <MetricCard label="Gastos variables" value={formatCurrency(totalVariable)} />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>Evolución mensual</CardTitle></CardHeader>
          <CardContent><MonthlyTrendChart data={byMonth} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Por categoría</CardTitle></CardHeader>
          <CardContent><ExpensesByCategoryChart data={categoryData} /></CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>Fijos vs. variables</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Progress value={pctFijo} />
            <div className="flex justify-between text-sm">
              <span>Fijos: {formatCurrency(totalFijo)} ({pctFijo}%)</span>
              <span className="text-muted-foreground">
                Variables: {formatCurrency(totalVariable)} ({100 - pctFijo}%)
              </span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Pagado vs. pendiente</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Progress value={totalAnual > 0 ? (totalPagado / totalAnual) * 100 : 0} />
            <div className="flex justify-between text-sm">
              <span className="text-success">Pagado: {formatCurrency(totalPagado)}</span>
              <span className="text-warning">Pendiente: {formatCurrency(totalPendiente)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>Gasto por miembro</CardTitle></CardHeader>
          <CardContent><ExpensesByCategoryChart data={memberData} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Los 5 gastos más grandes del año</CardTitle></CardHeader>
          <CardContent>
            {topExpenses.length === 0 ? (
              <p className="text-sm text-muted-foreground">Todavía no hay gastos cargados.</p>
            ) : (
              <div className="divide-y divide-border">
                {topExpenses.map((e) => (
                  <div key={e.id} className="flex items-center justify-between py-2 text-sm">
                    <div className="min-w-0">
                      <p className="truncate">{e.concept}</p>
                      <p className="text-xs text-muted-foreground">
                        {e.categories?.name ?? "Sin categoría"} · {formatDate(e.expense_date)}
                        {e.is_fixed && <Badge variant="default" className="ml-2">Fijo</Badge>}
                      </p>
                    </div>
                    <span className="tabular-nums shrink-0 ml-3">{formatCurrency(Number(e.amount))}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
