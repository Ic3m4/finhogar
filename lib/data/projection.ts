import { createClient } from "@/lib/supabase/server";
import type { ProjectionHorizon } from "@/components/dashboard/cashflow-projection";

function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}
function addMonths(date: Date, months: number) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}
function toIso(date: Date) {
  return date.toISOString().slice(0, 10);
}

export async function computeCashflowProjection(householdId: string): Promise<ProjectionHorizon[]> {
  const supabase = await createClient();
  const today = new Date();
  const todayIso = toIso(today);
  const maxHorizon = 90;
  const maxDateIso = toIso(addDays(today, maxHorizon));

  const threeMonthsAgo = toIso(addMonths(today, -3));

  const [
    { data: recentIncomes },
    { data: pendingExpenses },
    { data: loans },
    { data: cards },
    { data: services },
  ] = await Promise.all([
    supabase
      .from("incomes")
      .select("amount, income_date")
      .eq("household_id", householdId)
      .gte("income_date", threeMonthsAgo),
    supabase
      .from("expenses")
      .select("amount, due_date, status")
      .eq("household_id", householdId)
      .neq("status", "pagado")
      .not("due_date", "is", null)
      .gte("due_date", todayIso)
      .lte("due_date", maxDateIso),
    supabase
      .from("loans")
      .select("id, loan_payments(amount, status, due_date)")
      .eq("household_id", householdId),
    supabase
      .from("cards")
      .select("id, card_installments(total_amount, installments_total, installments_paid, first_due_date)")
      .eq("household_id", householdId),
    supabase
      .from("services")
      .select("id, default_amount, due_day")
      .eq("household_id", householdId)
      .eq("active", true)
      .not("due_day", "is", null)
      .not("default_amount", "is", null),
  ]);

  // Ingreso mensual estimado: promedio de los últimos 3 meses (o el total si hay menos historial)
  type IncomeRow = { amount: number; income_date: string };
  const incomes = (recentIncomes ?? []) as IncomeRow[];
  const monthsWithData = new Set(incomes.map((i) => i.income_date.slice(0, 7))).size || 1;
  const monthlyIncomeEstimate = incomes.reduce((s, i) => s + Number(i.amount), 0) / monthsWithData;

  // Compromisos conocidos: gastos pendientes con vencimiento, cuotas de préstamo, cuotas de tarjeta y servicios recurrentes
  type ExpenseRow = { amount: number; due_date: string };
  const expenseDates = (pendingExpenses ?? []) as ExpenseRow[];

  type LoanPayment = { amount: number | null; status: string; due_date: string | null };
  type LoanRow = { id: string; loan_payments: LoanPayment[] };
  const loanCommitments: { date: string; amount: number }[] = [];
  ((loans ?? []) as unknown as LoanRow[]).forEach((loan) => {
    loan.loan_payments
      .filter((p) => p.status !== "pagado" && p.due_date)
      .forEach((p) => loanCommitments.push({ date: p.due_date!, amount: Number(p.amount ?? 0) }));
  });

  type Installment = {
    total_amount: number;
    installments_total: number;
    installments_paid: number;
    first_due_date: string | null;
  };
  type CardRow = { id: string; card_installments: Installment[] };
  const cardCommitments: { date: string; amount: number }[] = [];
  ((cards ?? []) as unknown as CardRow[]).forEach((card) => {
    card.card_installments.forEach((inst) => {
      if (!inst.first_due_date) return;
      const perInstallment = Number(inst.total_amount) / inst.installments_total;
      const remaining = inst.installments_total - inst.installments_paid;
      for (let k = 0; k < remaining; k++) {
        const date = addMonths(new Date(inst.first_due_date), inst.installments_paid + k);
        cardCommitments.push({ date: toIso(date), amount: perInstallment });
      }
    });
  });

  type ServiceRow = { id: string; default_amount: number; due_day: number };
  const serviceCommitments: { date: string; amount: number }[] = [];
  ((services ?? []) as unknown as ServiceRow[]).forEach((s) => {
    for (let m = 0; m <= 3; m++) {
      let due = new Date(today.getFullYear(), today.getMonth() + m, s.due_day);
      if (m === 0 && due < today) due = addMonths(due, 1);
      serviceCommitments.push({ date: toIso(due), amount: Number(s.default_amount) });
    }
  });

  const allCommitments: { date: string; amount: number }[] = [
    ...expenseDates.map((e) => ({ date: e.due_date, amount: Number(e.amount) })),
    ...loanCommitments,
    ...cardCommitments,
    ...serviceCommitments,
  ];

  return ([30, 60, 90] as const).map((days) => {
    const limitIso = toIso(addDays(today, days));
    const compromisos = allCommitments
      .filter((c) => c.date >= todayIso && c.date <= limitIso)
      .reduce((s, c) => s + c.amount, 0);
    const ingresosEstimados = monthlyIncomeEstimate * (days / 30);
    return {
      days,
      ingresosEstimados,
      compromisos,
      saldoProyectado: ingresosEstimados - compromisos,
    };
  });
}
