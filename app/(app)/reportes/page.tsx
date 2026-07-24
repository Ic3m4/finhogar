import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MonthlyTrendChart } from "@/components/reports/monthly-trend-chart";
import { ExpensesByCategoryChart } from "@/components/dashboard/expenses-by-category-chart";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, MONTHS_ES } from "@/lib/utils";

export default async function ReportesPage() {
  const { householdId } = await getCurrentHousehold();
  if (!householdId) return null;

  const supabase = await createClient();
  const year = new Date().getFullYear();

  const { data } = await supabase
    .from("expenses")
    .select("amount, expense_date, categories(name)")
    .eq("household_id", householdId)
    .gte("expense_date", `${year}-01-01`)
    .lte("expense_date", `${year}-12-31`);

  type ExpenseRow = { amount: number; expense_date: string; categories: { name: string } | null };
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

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div>
        <h1 className="text-lg font-medium">Reportes {year}</h1>
        <p className="text-sm text-muted-foreground">
          Total gastado en el año: <span className="font-medium text-foreground">{formatCurrency(totalAnual)}</span>
        </p>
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
    </div>
  );
}
