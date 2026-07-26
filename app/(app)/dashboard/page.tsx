import Link from "next/link";
import {
  Wallet,
  TrendingDown,
  TrendingUp,
  AlertCircle,
  CreditCard,
  Landmark,
  Target,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/components/dashboard/metric-card";
import { ExpensesByCategoryChart } from "@/components/dashboard/expenses-by-category-chart";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function DashboardPage() {
  const { household, householdId } = await getCurrentHousehold();

  if (!householdId) {
    return (
      <div className="mx-auto max-w-md text-center py-20 space-y-3">
        <h2 className="text-lg font-medium">Todavía no tenés un hogar creado</h2>
        <p className="text-sm text-muted-foreground">
          Completá el alta de tu hogar para empezar a cargar gastos, servicios
          y objetivos compartidos.
        </p>
        <div className="flex justify-center gap-2">
          <Button asChild>
            <Link href="/onboarding/hogar">Configurar mi hogar</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/onboarding/unirse">Unirme con un código</Link>
          </Button>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .slice(0, 10);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    .toISOString()
    .slice(0, 10);

  const [
    { data: expensesRaw },
    { data: upcomingRaw },
    { data: goalsRaw },
    { data: cardsRaw },
    { data: loansRaw },
  ] = await Promise.all([
      supabase
        .from("expenses")
        .select("id, amount, status, category_id, categories(name)")
        .eq("household_id", householdId)
        .gte("expense_date", monthStart)
        .lte("expense_date", monthEnd),
      supabase
        .from("expenses")
        .select("id, concept, amount, due_date")
        .eq("household_id", householdId)
        .eq("status", "pendiente")
        .not("due_date", "is", null)
        .order("due_date", { ascending: true })
        .limit(5),
      supabase
        .from("savings_goals")
        .select("id, name, target_amount, currency")
        .eq("household_id", householdId)
        .limit(3),
      supabase.from("cards").select("id, name").eq("household_id", householdId),
      supabase
        .from("loans")
        .select("id, name, principal_amount, currency")
        .eq("household_id", householdId)
        .limit(1),
    ]);

  type ExpenseWithCategory = {
    id: string;
    amount: number;
    status: string;
    category_id: string | null;
    categories: { name: string } | null;
  };
  type UpcomingExpense = { id: string; concept: string; amount: number; due_date: string | null };
  type GoalRow = { id: string; name: string; target_amount: number; currency: string };
  type CardRow = { id: string; name: string };
  type LoanRow = { id: string; name: string; principal_amount: number; currency: string };

  const expenses = (expensesRaw ?? []) as unknown as ExpenseWithCategory[];
  const upcoming = (upcomingRaw ?? []) as UpcomingExpense[];
  const goals = (goalsRaw ?? []) as GoalRow[];
  const cards = (cardsRaw ?? []) as CardRow[];
  const loans = (loansRaw ?? []) as LoanRow[];

  const totalGastos = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const pendientes = expenses.filter((e) => e.status === "pendiente").length;

  const byCategory = new Map<string, number>();
  expenses.forEach((e) => {
    const cat = e.categories?.name ?? "Sin categoría";
    byCategory.set(cat, (byCategory.get(cat) ?? 0) + Number(e.amount));
  });
  const chartData = Array.from(byCategory.entries()).map(([category, total]) => ({
    category,
    total,
  }));

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-lg font-medium">
          Hola, {household?.name ?? "tu hogar"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric" }).format(now)}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard
          label="Gastos del mes"
          value={formatCurrency(totalGastos)}
          icon={TrendingDown}
        />
        <MetricCard label="Ingresos del mes" value={formatCurrency(0)} icon={TrendingUp} />
        <MetricCard
          label="Balance"
          value={formatCurrency(-totalGastos)}
          icon={Wallet}
          tone={totalGastos > 0 ? "warning" : "success"}
        />
        <MetricCard
          label="Pendientes"
          value={String(pendientes)}
          icon={AlertCircle}
          tone={pendientes > 0 ? "warning" : "default"}
        />
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Gastos por categoría este mes</CardTitle>
          </CardHeader>
          <CardContent>
            <ExpensesByCategoryChart data={chartData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Próximos vencimientos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {(upcoming ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground">
                No hay vencimientos próximos cargados.
              </p>
            )}
            {(upcoming ?? []).map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <span className="truncate">{item.concept}</span>
                <span className="text-muted-foreground shrink-0 ml-2">
                  {item.due_date ? formatDate(item.due_date) : "-"}
                </span>
              </div>
            ))}
            <Button variant="ghost" size="sm" asChild className="w-full justify-between mt-1">
              <Link href="/gastos">
                Ver todos <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-4 w-4" /> Objetivos de ahorro
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {(goals ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground">
                Todavía no creaste objetivos de ahorro.
              </p>
            )}
            {(goals ?? []).map((goal) => (
              <div key={goal.id} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span>{goal.name}</span>
                  <span className="text-muted-foreground">
                    {formatCurrency(0, goal.currency)} / {formatCurrency(goal.target_amount, goal.currency)}
                  </span>
                </div>
                <Progress value={0} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" /> Tarjetas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {(cards ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground">
                Todavía no agregaste tarjetas.
              </p>
            )}
            {(cards ?? []).map((card) => (
              <div key={card.id} className="flex justify-between text-sm">
                <span>{card.name}</span>
                <span className="text-muted-foreground">Ver cuotas</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Landmark className="h-4 w-4" /> Préstamo
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(loans ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Todavía no cargaste ningún préstamo.
              </p>
            ) : (
              <div>
                <p className="text-sm text-muted-foreground">{loans![0].name}</p>
                <p className="text-lg font-medium">
                  {formatCurrency(loans![0].principal_amount, loans![0].currency)}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
