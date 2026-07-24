import { FinanceCalendar, type CalendarEvent } from "@/components/calendar/finance-calendar";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";

export default async function CalendarioPage() {
  const { householdId } = await getCurrentHousehold();
  if (!householdId) return null;

  const supabase = await createClient();

  const [{ data: expenses }, { data: services }, { data: loanPayments }, { data: projects }] =
    await Promise.all([
      supabase
        .from("expenses")
        .select("id, concept, due_date")
        .eq("household_id", householdId)
        .not("due_date", "is", null),
      supabase
        .from("services")
        .select("id, name, due_day")
        .eq("household_id", householdId)
        .not("due_day", "is", null),
      supabase
        .from("loan_payments")
        .select("id, due_date, loans!inner(name, household_id)")
        .eq("loans.household_id", householdId)
        .not("due_date", "is", null),
      supabase
        .from("home_projects")
        .select("id, name, due_date")
        .eq("household_id", householdId)
        .not("due_date", "is", null),
    ]);

  const now = new Date();

  type ExpenseRow = { id: string; concept: string; due_date: string | null };
  type ServiceRow = { id: string; name: string; due_day: number | null };
  type LoanPaymentRow = { id: string; due_date: string | null; loans: { name: string } };
  type ProjectRow = { id: string; name: string; due_date: string | null };

  const events: CalendarEvent[] = [
    ...((expenses ?? []) as ExpenseRow[]).map((e) => ({
      id: `expense-${e.id}`,
      title: e.concept,
      date: e.due_date as string,
      color: "var(--chart-1)",
    })),
    ...((services ?? []) as ServiceRow[]).map((s) => ({
      id: `service-${s.id}`,
      title: s.name,
      date: new Date(now.getFullYear(), now.getMonth(), s.due_day as number)
        .toISOString()
        .slice(0, 10),
      color: "var(--chart-2)",
    })),
    ...((loanPayments ?? []) as unknown as LoanPaymentRow[]).map((p) => ({
      id: `loan-${p.id}`,
      title: p.loans.name,
      date: p.due_date as string,
      color: "var(--chart-4)",
    })),
    ...((projects ?? []) as ProjectRow[]).map((p) => ({
      id: `project-${p.id}`,
      title: p.name,
      date: p.due_date as string,
      color: "var(--chart-5)",
    })),
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div>
        <h1 className="text-lg font-medium">Calendario financiero</h1>
        <p className="text-sm text-muted-foreground">
          Vencimientos de gastos, servicios, cuotas de préstamo y refacciones.
        </p>
      </div>
      <FinanceCalendar events={events} />
    </div>
  );
}
