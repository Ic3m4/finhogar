import Link from "next/link";
import {
  Wallet,
  TrendingDown,
  TrendingUp,
  AlertCircle,
  CalendarClock,
  PiggyBank,
  Percent,
  ListChecks,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/components/dashboard/metric-card";
import { BalanceRing } from "@/components/dashboard/balance-ring";
import { MonthStatusList, type MonthStatusItem } from "@/components/dashboard/month-status-list";
import { MonthlyGrid, type GridCell } from "@/components/dashboard/monthly-grid";
import { ExpensesByPerson, type PersonExpenseSummary } from "@/components/dashboard/expenses-by-person";
import { CashflowProjection } from "@/components/dashboard/cashflow-projection";
import { computeCashflowProjection } from "@/lib/data/projection";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate, MONTHS_ES } from "@/lib/utils";

export default async function DashboardPage() {
  const { household, householdId, members } = await getCurrentHousehold();

  if (!householdId) {
    return (
      <div className="mx-auto max-w-md text-center py-20 space-y-3">
        <h2 className="text-lg font-medium">Todavía no tenés un hogar creado</h2>
        <p className="text-sm text-muted-foreground">
          Completá el alta de tu hogar para empezar a cargar gastos, servicios
          y objetivos compartidos.
        </p>
        <div className="flex justify-center gap-2">
          <Button asChild><Link href="/onboarding/hogar">Configurar mi hogar</Link></Button>
          <Button variant="outline" asChild><Link href="/onboarding/unirse">Unirme con un código</Link></Button>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonthIdx = now.getMonth();
  const todayIso = now.toISOString().slice(0, 10);
  const monthStart = new Date(currentYear, currentMonthIdx, 1).toISOString().slice(0, 10);
  const monthEnd = new Date(currentYear, currentMonthIdx + 1, 0).toISOString().slice(0, 10);
  const prevMonthStart = new Date(currentYear, currentMonthIdx - 1, 1).toISOString().slice(0, 10);
  const prevMonthEnd = new Date(currentYear, currentMonthIdx, 0).toISOString().slice(0, 10);
  const tomorrowIso = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const [
    { data: monthExpensesRaw },
    { data: prevExpensesRaw },
    { data: yearFixedExpensesRaw },
    { data: incomesRaw },
    { data: prevIncomesRaw },
    { data: contributionsRaw },
    { data: cardsRaw },
    { data: loansRaw },
    { data: servicesRaw },
    { data: categories },
    projection,
  ] = await Promise.all([
    supabase
      .from("expenses")
      .select(
        "id, concept, amount, currency, status, due_date, expense_date, is_fixed, category_id, payment_method, notes, responsible_user_id, service_id, categories(name), expense_splits(user_id, percentage)",
      )
      .eq("household_id", householdId)
      .or(
        `and(expense_date.gte.${monthStart},expense_date.lte.${monthEnd}),and(due_date.gte.${monthStart},due_date.lte.${monthEnd})`,
      ),
    supabase.from("expenses").select("amount")
      .eq("household_id", householdId).gte("expense_date", prevMonthStart).lte("expense_date", prevMonthEnd),
    supabase.from("expenses").select("id, service_id, concept, amount, status, expense_date, due_date, paid_from, responsible_user_id")
      .eq("household_id", householdId).eq("is_fixed", true).not("service_id", "is", null)
      .gte("expense_date", `${currentYear}-01-01`).lte("expense_date", `${currentYear}-12-31`),
    supabase.from("incomes").select("amount")
      .eq("household_id", householdId).gte("income_date", monthStart).lte("income_date", monthEnd),
    supabase.from("incomes").select("amount")
      .eq("household_id", householdId).gte("income_date", prevMonthStart).lte("income_date", prevMonthEnd),
    supabase.from("savings_contributions").select("amount, contribution_date, savings_goals!inner(household_id)")
      .eq("savings_goals.household_id", householdId)
      .gte("contribution_date", monthStart).lte("contribution_date", monthEnd),
    supabase.from("cards").select("id, name").eq("household_id", householdId),
    supabase.from("loans").select("id, name, currency, loan_payments(amount, status, due_date)")
      .eq("household_id", householdId),
    supabase.from("services").select("id, name, due_day, active, default_amount")
      .eq("household_id", householdId).eq("active", true).order("name"),
    supabase.from("categories").select("id, name").eq("household_id", householdId),
    computeCashflowProjection(householdId),
  ]);

  type Split = { user_id: string; percentage: number };
  type ExpenseRow = {
    id: string; concept: string; amount: number; currency: string; status: "pendiente" | "pagado" | "vencido";
    due_date: string | null; expense_date: string; is_fixed: boolean; category_id: string | null;
    payment_method: string | null; notes: string | null; responsible_user_id: string | null; service_id: string | null;
    categories: { name: string } | null; expense_splits: Split[];
  };
  type LoanPayment = { amount: number | null; status: string; due_date: string | null };
  type LoanRow = { id: string; name: string; currency: string; loan_payments: LoanPayment[] };
  type ServiceRow = { id: string; name: string; due_day: number | null; active: boolean; default_amount: number | null };
  type CardRow = { id: string; name: string };
  type FixedExpenseRow = {
    id: string; service_id: string; concept: string; amount: number; status: "pendiente" | "pagado" | "vencido";
    expense_date: string; due_date: string | null; paid_from: "conjunta" | "individual" | null;
    responsible_user_id: string | null;
  };

  const monthExpensesAll = (monthExpensesRaw ?? []) as unknown as ExpenseRow[];
  const prevExpenses = (prevExpensesRaw ?? []) as { amount: number }[];
  const incomes = (incomesRaw ?? []) as { amount: number }[];
  const prevIncomes = (prevIncomesRaw ?? []) as { amount: number }[];
  const contributions = (contributionsRaw ?? []) as { amount: number }[];
  const cards = (cardsRaw ?? []) as CardRow[];
  const loans = (loansRaw ?? []) as unknown as LoanRow[];
  const services = (servicesRaw ?? []) as ServiceRow[];
  const yearFixedExpenses = (yearFixedExpensesRaw ?? []) as FixedExpenseRow[];

  // Gastos "variables" del mes = los que no vienen de un servicio (no fijos / sin service_id)
  const monthVariableExpenses = monthExpensesAll.filter((e) => !e.service_id);

  // ---- Planilla mensual: 12 meses x cada servicio activo ----
  const gridServiceIds = services.map((s) => s.id);
  const gridConcepts = services.map((s) => s.name);
  const gridMonths = MONTHS_ES;

  const gridCells: (GridCell | null)[][] = gridMonths.map((_, mIdx) =>
    services.map((service) => {
      const match = yearFixedExpenses.find(
        (e) => e.service_id === service.id && new Date(e.expense_date).getMonth() === mIdx,
      );
      if (match) {
        const isVencido = match.status !== "pagado" && !!match.due_date && match.due_date < todayIso;
        return {
          amount: Number(match.amount),
          status: match.status === "pagado" ? "pagado" : "pendiente",
          paidFrom: match.paid_from,
          responsibleUserId: match.responsible_user_id,
          isVencido,
        };
      }
      // "Fantasma": todavía no se cargó este mes, pero mostramos el monto habitual del servicio
      if (service.default_amount) {
        return {
          amount: Number(service.default_amount),
          status: "pendiente",
          paidFrom: null,
          responsibleUserId: null,
          isVencido: false,
        };
      }
      return { amount: null, status: "pendiente", paidFrom: null, responsibleUserId: null, isVencido: false };
    }),
  );
  const gridMonthTotals = gridCells.map((row) => row.reduce((s, c) => s + (c?.amount ?? 0), 0));

  // ---- KPIs del mes actual: combina lo cargado + lo "fantasma" de servicios sin marcar ----
  const fixedThisMonthCells = gridCells[currentMonthIdx] ?? [];
  const totalFijosMes = fixedThisMonthCells.reduce((s, c) => s + (c?.amount ?? 0), 0);
  const totalVariablesMes = monthVariableExpenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalGastos = totalFijosMes + totalVariablesMes;

  const totalGastosPrev = prevExpenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalIngresos = incomes.reduce((s, i) => s + Number(i.amount), 0);
  const totalIngresosPrev = prevIncomes.reduce((s, i) => s + Number(i.amount), 0);
  const totalAhorro = contributions.reduce((s, c) => s + Number(c.amount), 0);

  const pendientesFijos = fixedThisMonthCells.filter((c) => c && c.status !== "pagado" && c.amount).length;
  const pendientesVariables = monthVariableExpenses.filter((e) => e.status !== "pagado").length;
  const pendientes = pendientesFijos + pendientesVariables;

  const deltaGastos = totalGastosPrev > 0 ? ((totalGastos - totalGastosPrev) / totalGastosPrev) * 100 : null;
  const deltaIngresos = totalIngresosPrev > 0 ? ((totalIngresos - totalIngresosPrev) / totalIngresosPrev) * 100 : null;
  const pctComprometido = totalIngresos > 0 ? (totalGastos / totalIngresos) * 100 : null;

  // Próximo vencimiento: variables con due_date + fijos (reales o fantasma) según due_day del servicio
  const vencimientosFijos = services
    .filter((s) => s.due_day)
    .map((s) => {
      let due = new Date(currentYear, currentMonthIdx, s.due_day!);
      if (due < now) due = new Date(currentYear, currentMonthIdx + 1, s.due_day!);
      const cell = gridCells[due.getMonth()]?.[services.findIndex((x) => x.id === s.id)];
      if (cell?.status === "pagado") return null;
      return due.toISOString().slice(0, 10);
    })
    .filter((d): d is string => !!d);
  const vencimientosVariables = monthVariableExpenses
    .filter((e) => e.status !== "pagado" && e.due_date)
    .map((e) => e.due_date!);
  const proximoVencimiento = [...vencimientosFijos, ...vencimientosVariables].sort()[0];

  // ---- Estado de gastos variables del mes ----
  function memberName(userId: string | null) {
    return members.find((m) => m.user_id === userId)?.display_name ?? "Sin asignar";
  }
  function responsableLabel(e: ExpenseRow) {
    if (e.expense_splits.length === 2) {
      return e.expense_splits.map((s) => `${memberName(s.user_id)} ${s.percentage}%`).join(" / ");
    }
    return memberName(e.responsible_user_id);
  }
  function displayStatus(e: ExpenseRow): MonthStatusItem["displayStatus"] {
    if (e.status === "pagado") return "pagado";
    if (e.due_date && e.due_date < todayIso) return "vencido";
    if (e.due_date && e.due_date <= tomorrowIso) return "vence_pronto";
    return "pendiente";
  }
  const STATUS_LABELS: Record<MonthStatusItem["displayStatus"], string> = {
    pagado: "Pagado", vencido: "Vencido", vence_pronto: "Vence pronto",
    pendiente: "Pendiente", no_corresponde: "No corresponde este mes",
  };
  const variableItems: MonthStatusItem[] = monthVariableExpenses
    .sort((a, b) => (a.due_date ?? a.expense_date).localeCompare(b.due_date ?? b.expense_date))
    .map((e) => ({
      kind: "expense",
      id: e.id,
      concept: e.concept,
      amount: Number(e.amount),
      currency: e.currency,
      due_date: e.due_date,
      responsable: responsableLabel(e),
      displayStatus: displayStatus(e),
      statusLabel: STATUS_LABELS[displayStatus(e)],
      expense: {
        id: e.id, concept: e.concept, amount: Number(e.amount), currency: e.currency,
        category_id: e.category_id, expense_date: e.expense_date, due_date: e.due_date,
        status: e.status, payment_method: e.payment_method, notes: e.notes, is_fixed: e.is_fixed,
        responsible_user_id: e.responsible_user_id, is_split: e.expense_splits.length === 2,
        split_percentage: e.expense_splits.find((s) => s.user_id === e.responsible_user_id)?.percentage ?? 50,
      },
    }));

  // ---- Gastos por persona: solo lo marcado como INDIVIDUAL en la planilla + gastos variables con responsable ----
  const personTotals = new Map<string, { total: number; concepts: string[] }>();
  let totalConjunto = 0;

  fixedThisMonthCells.forEach((cell, idx) => {
    if (!cell || !cell.amount) return;
    if (cell.paidFrom === "individual" && cell.responsibleUserId) {
      const entry = personTotals.get(cell.responsibleUserId) ?? { total: 0, concepts: [] };
      entry.total += cell.amount;
      entry.concepts.push(services[idx]?.name ?? "Gasto fijo");
      personTotals.set(cell.responsibleUserId, entry);
    } else if (cell.paidFrom === "conjunta") {
      totalConjunto += cell.amount;
    }
  });
  monthVariableExpenses.forEach((e) => {
    if (e.expense_splits.length === 2) {
      e.expense_splits.forEach((s) => {
        const entry = personTotals.get(s.user_id) ?? { total: 0, concepts: [] };
        entry.total += Number(e.amount) * (s.percentage / 100);
        entry.concepts.push(`${e.concept} (${s.percentage}%)`);
        personTotals.set(s.user_id, entry);
      });
    } else if (e.responsible_user_id) {
      const entry = personTotals.get(e.responsible_user_id) ?? { total: 0, concepts: [] };
      entry.total += Number(e.amount);
      entry.concepts.push(e.concept);
      personTotals.set(e.responsible_user_id, entry);
    }
  });
  const people: PersonExpenseSummary[] = members
    .map((m) => ({
      userId: m.user_id,
      name: m.display_name ?? "Miembro",
      total: personTotals.get(m.user_id)?.total ?? 0,
      concepts: personTotals.get(m.user_id)?.concepts ?? [],
    }))
    .filter((p) => p.total > 0);

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <div>
        <h1 className="text-xl font-medium">Hola, {household?.name ?? "tu hogar"}</h1>
        <p className="text-sm text-muted-foreground">
          {new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "long", year: "numeric" }).format(now)}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Gastos del mes" value={formatCurrency(totalGastos)} icon={TrendingDown} deltaPct={deltaGastos} deltaGoodDirection="down" />
        <MetricCard label="Ingresos del mes" value={formatCurrency(totalIngresos)} icon={TrendingUp} tone="success" deltaPct={deltaIngresos} deltaGoodDirection="up" />
        <MetricCard label="Balance" value={formatCurrency(totalIngresos - totalGastos)} icon={Wallet} tone={totalIngresos - totalGastos >= 0 ? "success" : "warning"} />
        <MetricCard label="Gastos pendientes" value={String(pendientes)} icon={AlertCircle} tone={pendientes > 0 ? "warning" : "default"} />
        <MetricCard
          label="Próximo vencimiento"
          value={proximoVencimiento ? formatDate(proximoVencimiento) : "Sin pendientes"}
          icon={CalendarClock}
        />
        <MetricCard
          label="% del sueldo comprometido"
          value={pctComprometido != null ? `${pctComprometido.toFixed(0)}%` : "-"}
          icon={Percent}
          tone={pctComprometido != null && pctComprometido > 80 ? "warning" : "default"}
        />
        <MetricCard label="Ahorro generado" value={formatCurrency(totalAhorro)} icon={PiggyBank} tone="success" />
        <MetricCard label="Gastos del mes cargados" value={String(monthExpensesAll.length)} icon={ListChecks} />
      </div>

      <Card>
        <CardHeader><CardTitle>Balance del mes</CardTitle></CardHeader>
        <CardContent><BalanceRing ingresos={totalIngresos} gastos={totalGastos} /></CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Planilla mensual {currentYear}</CardTitle>
          <p className="text-xs text-muted-foreground">
            Tocá cualquier celda (tenga o no monto) para cargarla como pagada — conjunta o individual — o dejarla pendiente.
          </p>
        </CardHeader>
        <CardContent>
          {gridConcepts.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Todavía no tenés servicios fijos cargados. Agregalos en la sección Servicios.
            </p>
          ) : (
            <MonthlyGrid
              serviceIds={gridServiceIds}
              concepts={gridConcepts}
              months={gridMonths}
              year={currentYear}
              cells={gridCells}
              monthTotals={gridMonthTotals}
              members={members}
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Otros gastos del mes (variables)</CardTitle></CardHeader>
        <CardContent>
          {variableItems.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No hay gastos variables cargados este mes (supermercado, extras, etc.).
            </p>
          ) : (
            <MonthStatusList items={variableItems} categories={categories ?? []} members={members} />
          )}
        </CardContent>
      </Card>

      <ExpensesByPerson people={people} sharedTotal={totalConjunto} />

      <CashflowProjection horizons={projection} />

      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>Tarjetas</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {cards.length === 0 && <p className="text-sm text-muted-foreground">Todavía no agregaste tarjetas.</p>}
            {cards.map((card) => (
              <div key={card.id} className="flex justify-between text-sm">
                <span>{card.name}</span>
                <Link href="/tarjetas" className="text-muted-foreground hover:text-foreground">Ver cuotas</Link>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Préstamos</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {loans.length === 0 && <p className="text-sm text-muted-foreground">Todavía no cargaste préstamos.</p>}
            {loans.map((loan) => {
              const pending = loan.loan_payments.filter((p) => p.status !== "pagado").reduce((s, p) => s + Number(p.amount ?? 0), 0);
              return (
                <div key={loan.id} className="flex justify-between text-sm">
                  <span>{loan.name}</span>
                  <span className="text-warning tabular-nums">{formatCurrency(pending, loan.currency)}</span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
