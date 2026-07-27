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
  CalendarClock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/components/dashboard/metric-card";
import { AreaTrendChart } from "@/components/dashboard/area-trend-chart";
import { BalanceRing } from "@/components/dashboard/balance-ring";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate, MONTHS_ES } from "@/lib/utils";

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
  const todayIso = now.toISOString().slice(0, 10);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().slice(0, 10);
  const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().slice(0, 10);
  const yearStart = new Date(now.getFullYear(), 0, 1).toISOString().slice(0, 10);
  const in30days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const [
    { data: expensesRaw },
    { data: prevExpensesRaw },
    { data: yearExpensesRaw },
    { data: pendingExpensesRaw },
    { data: incomesRaw },
    { data: prevIncomesRaw },
    { data: goalsRaw },
    { data: cardsRaw },
    { data: loansRaw },
    { data: servicesRaw },
  ] = await Promise.all([
    supabase.from("expenses").select("id, amount, status, is_fixed, category_id, categories(name)")
      .eq("household_id", householdId).gte("expense_date", monthStart).lte("expense_date", monthEnd),
    supabase.from("expenses").select("amount")
      .eq("household_id", householdId).gte("expense_date", prevMonthStart).lte("expense_date", prevMonthEnd),
    supabase.from("expenses").select("amount, expense_date")
      .eq("household_id", householdId).gte("expense_date", yearStart).lte("expense_date", monthEnd),
    supabase.from("expenses").select("id, concept, due_date")
      .eq("household_id", householdId).neq("status", "pagado").not("due_date", "is", null)
      .gte("due_date", todayIso).lte("due_date", in30days).order("due_date", { ascending: true }),
    supabase.from("incomes").select("amount")
      .eq("household_id", householdId).gte("income_date", monthStart).lte("income_date", monthEnd),
    supabase.from("incomes").select("amount")
      .eq("household_id", householdId).gte("income_date", prevMonthStart).lte("income_date", prevMonthEnd),
    supabase.from("savings_goals").select("id, name, target_amount, currency, savings_contributions(amount)")
      .eq("household_id", householdId).limit(3),
    supabase.from("cards").select("id, name").eq("household_id", householdId),
    supabase.from("loans").select("id, name, currency, loan_payments(amount, status, due_date)")
      .eq("household_id", householdId),
    supabase.from("services").select("id, concept:name, due_day")
      .eq("household_id", householdId).eq("active", true).not("due_day", "is", null),
  ]);

  type ExpenseWithCategory = {
    id: string; amount: number; status: string; is_fixed: boolean; category_id: string | null;
    categories: { name: string } | null;
  };
  type GoalRow = { id: string; name: string; target_amount: number; currency: string; savings_contributions: { amount: number }[] };
  type CardRow = { id: string; name: string };
  type LoanPayment = { amount: number | null; status: string; due_date: string | null };
  type LoanRow = { id: string; name: string; currency: string; loan_payments: LoanPayment[] };
  type ServiceRow = { id: string; concept: string; due_day: number };

  const expenses = (expensesRaw ?? []) as unknown as ExpenseWithCategory[];
  const prevExpenses = (prevExpensesRaw ?? []) as { amount: number }[];
  const yearExpenses = (yearExpensesRaw ?? []) as { amount: number; expense_date: string }[];
  const incomes = (incomesRaw ?? []) as { amount: number }[];
  const prevIncomes = (prevIncomesRaw ?? []) as { amount: number }[];
  const goals = (goalsRaw ?? []) as unknown as GoalRow[];
  const cards = (cardsRaw ?? []) as CardRow[];
  const loans = (loansRaw ?? []) as unknown as LoanRow[];
  const services = (servicesRaw ?? []) as unknown as ServiceRow[];

  const totalGastos = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalGastosPrev = prevExpenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalIngresos = incomes.reduce((s, i) => s + Number(i.amount), 0);
  const totalIngresosPrev = prevIncomes.reduce((s, i) => s + Number(i.amount), 0);
  const pendientes = expenses.filter((e) => e.status === "pendiente").length;

  const deltaGastos = totalGastosPrev > 0 ? ((totalGastos - totalGastosPrev) / totalGastosPrev) * 100 : null;
  const deltaIngresos = totalIngresosPrev > 0 ? ((totalIngresos - totalIngresosPrev) / totalIngresosPrev) * 100 : null;

  const monthlyTrend = MONTHS_ES.slice(0, now.getMonth() + 1).map((m, idx) => {
    const total = yearExpenses
      .filter((e) => new Date(e.expense_date).getMonth() === idx)
      .reduce((s, e) => s + Number(e.amount), 0);
    return { month: m.slice(0, 3), total };
  });

  const upcoming: { id: string; concept: string; due_date: string }[] = [
    ...((pendingExpensesRaw ?? []) as { id: string; concept: string; due_date: string }[]),
  ];
  services.forEach((s) => {
    let due = new Date(now.getFullYear(), now.getMonth(), s.due_day);
    if (due < now) due = new Date(now.getFullYear(), now.getMonth() + 1, s.due_day);
    const iso = due.toISOString().slice(0, 10);
    if (iso <= in30days) upcoming.push({ id: `service-${s.id}`, concept: s.concept, due_date: iso });
  });
  loans.forEach((loan) => {
    loan.loan_payments
      .filter((p) => p.status !== "pagado" && p.due_date && p.due_date >= todayIso && p.due_date! <= in30days)
      .forEach((p, idx) => upcoming.push({ id: `loan-${loan.id}-${idx}`, concept: `Cuota ${loan.name}`, due_date: p.due_date! }));
  });
  upcoming.sort((a, b) => a.due_date.localeCompare(b.due_date));
  const upcomingTop = upcoming.slice(0, 5);

  const loanPending = loans.reduce((sum, loan) => {
    const pending = loan.loan_payments.filter((p) => p.status !== "pagado").reduce((s, p) => s + Number(p.amount ?? 0), 0);
    return sum + pending;
  }, 0);

  const totalFijo = expenses.filter((e) => e.is_fixed).reduce((s, e) => s + Number(e.amount), 0);
  const totalVariable = totalGastos - totalFijo;

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <div className="flex items-end justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-xl font-medium">Hola, {household?.name ?? "tu hogar"}</h1>
          <p className="text-sm text-muted-foreground">
            {new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "long", year: "numeric" }).format(now)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard
          label="Gastos del mes"
          value={formatCurrency(totalGastos)}
          icon={TrendingDown}
          deltaPct={deltaGastos}
          deltaGoodDirection="down"
        />
        <MetricCard
          label="Ingresos del mes"
          value={formatCurrency(totalIngresos)}
          icon={TrendingUp}
          tone="success"
          deltaPct={deltaIngresos}
          deltaGoodDirection="up"
        />
        <MetricCard
          label="Balance"
          value={formatCurrency(totalIngresos - totalGastos)}
          icon={Wallet}
          tone={totalIngresos - totalGastos >= 0 ? "success" : "warning"}
        />
        <MetricCard
          label="Gastos pendientes"
          value={String(pendientes)}
          icon={AlertCircle}
          tone={pendientes > 0 ? "warning" : "default"}
        />
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Evolución de gastos {now.getFullYear()}</CardTitle>
          </CardHeader>
          <CardContent>
            <AreaTrendChart data={monthlyTrend} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Balance del mes</CardTitle>
          </CardHeader>
          <CardContent>
            <BalanceRing ingresos={totalIngresos} gastos={totalGastos} />
            <div className="mt-2 space-y-2 border-t border-border pt-3">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Fijos</span>
                <span className="tabular-nums">{formatCurrency(totalFijo)}</span>
              </div>
              <Progress value={totalGastos > 0 ? (totalFijo / totalGastos) * 100 : 0} />
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Variables</span>
                <span className="tabular-nums">{formatCurrency(totalVariable)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4" /> Próximos vencimientos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingTop.length === 0 && (
              <p className="text-sm text-muted-foreground">No hay vencimientos en los próximos 30 días.</p>
            )}
            {upcomingTop.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <span className="truncate">{item.concept}</span>
                <Badge variant={item.due_date <= todayIso ? "destructive" : "warning"}>
                  {formatDate(item.due_date)}
                </Badge>
              </div>
            ))}
            <Button variant="ghost" size="sm" asChild className="w-full justify-between mt-1">
              <Link href="/calendario">Ver calendario <ArrowRight className="h-3.5 w-3.5" /></Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-4 w-4" /> Objetivos de ahorro
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {goals.length === 0 && (
              <p className="text-sm text-muted-foreground">Todavía no creaste objetivos de ahorro.</p>
            )}
            {goals.map((goal) => {
              const total = (goal.savings_contributions ?? []).reduce((s, c) => s + Number(c.amount), 0);
              const pct = Math.min(100, (total / Number(goal.target_amount)) * 100);
              return (
                <div key={goal.id} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span>{goal.name}</span>
                    <span className="text-muted-foreground">
                      {formatCurrency(total, goal.currency)} / {formatCurrency(goal.target_amount, goal.currency)}
                    </span>
                  </div>
                  <Progress value={pct} />
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" /> Tarjetas y préstamos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {cards.length === 0 && loans.length === 0 && (
              <p className="text-sm text-muted-foreground">Todavía no agregaste tarjetas ni préstamos.</p>
            )}
            {cards.map((card) => (
              <div key={card.id} className="flex justify-between text-sm">
                <span className="flex items-center gap-1.5"><CreditCard className="h-3.5 w-3.5 text-muted-foreground" />{card.name}</span>
                <Link href="/tarjetas" className="text-muted-foreground hover:text-foreground">Ver cuotas</Link>
              </div>
            ))}
            {loans.length > 0 && (
              <div className="flex justify-between text-sm pt-2 border-t border-border">
                <span className="flex items-center gap-1.5"><Landmark className="h-3.5 w-3.5 text-muted-foreground" />
                  {loans.length === 1 ? loans[0].name : `${loans.length} préstamos`}
                </span>
                <span className="text-warning tabular-nums">
                  {formatCurrency(loanPending, loans[0]?.currency ?? "ARS")}
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
