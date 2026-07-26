import Link from "next/link";
import { Receipt } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExpenseFormDialog } from "@/components/expenses/expense-form-dialog";
import { ExpenseRowActions } from "@/components/expenses/expense-row-actions";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { ExpenseStatus } from "@/types/database.types";

const STATUS_VARIANT: Record<ExpenseStatus, "warning" | "success" | "destructive"> = {
  pendiente: "warning",
  pagado: "success",
  vencido: "destructive",
};

const STATUS_LABEL: Record<ExpenseStatus, string> = {
  pendiente: "Pendiente",
  pagado: "Pagado",
  vencido: "Vencido",
};

export default async function GastosPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string }>;
}) {
  const { tipo } = await searchParams;
  const { householdId } = await getCurrentHousehold();

  if (!householdId) {
    return <p className="text-sm text-muted-foreground">Configurá tu hogar primero.</p>;
  }

  const supabase = await createClient();

  const [{ data: expensesRaw }, { data: categories }] = await Promise.all([
    supabase
      .from("expenses")
      .select("id, concept, amount, currency, status, due_date, expense_date, is_fixed, categories(name, icon)")
      .eq("household_id", householdId)
      .order("expense_date", { ascending: false })
      .limit(100),
    supabase
      .from("categories")
      .select("id, name")
      .eq("household_id", householdId)
      .order("name"),
  ]);

  type ExpenseRow = {
    id: string;
    concept: string;
    amount: number;
    currency: string;
    status: string;
    due_date: string | null;
    expense_date: string;
    is_fixed: boolean;
    categories: { name: string; icon: string | null } | null;
  };
  const expenses = ((expensesRaw ?? []) as unknown as ExpenseRow[]).filter((e) => {
    if (tipo === "fijo") return e.is_fixed;
    if (tipo === "variable") return !e.is_fixed;
    return true;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium">Gastos mensuales</h1>
          <p className="text-sm text-muted-foreground">
            Servicios, auto y gastos extraordinarios en un solo lugar.
          </p>
        </div>
        <ExpenseFormDialog categories={categories ?? []} />
      </div>

      <div className="flex gap-2">
        <Button variant={!tipo ? "secondary" : "ghost"} size="sm" asChild>
          <Link href="/gastos">Todos</Link>
        </Button>
        <Button variant={tipo === "fijo" ? "secondary" : "ghost"} size="sm" asChild>
          <Link href="/gastos?tipo=fijo">Fijos</Link>
        </Button>
        <Button variant={tipo === "variable" ? "secondary" : "ghost"} size="sm" asChild>
          <Link href="/gastos?tipo=variable">Variables</Link>
        </Button>
      </div>

      <Card className="overflow-hidden">
        {expenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
            <Receipt className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm font-medium">Todavía no cargaste gastos</p>
            <p className="text-sm text-muted-foreground max-w-xs">
              Agregá el primero con el botón &ldquo;Nuevo gasto&rdquo;.
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-muted-foreground">
                <th className="px-4 py-2.5 font-medium">Concepto</th>
                <th className="px-4 py-2.5 font-medium">Categoría</th>
                <th className="px-4 py-2.5 font-medium">Tipo</th>
                <th className="px-4 py-2.5 font-medium text-right">Monto</th>
                <th className="px-4 py-2.5 font-medium">Estado</th>
                <th className="px-4 py-2.5 font-medium text-right">Vence</th>
                <th className="px-4 py-2.5 font-medium w-8" />
              </tr>
            </thead>
            <tbody>
              {expenses.map((expense) => (
                <tr key={expense.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-2.5">{expense.concept}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">
                    {expense.categories?.name ?? "Sin categoría"}
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge variant={expense.is_fixed ? "default" : "outline"}>
                      {expense.is_fixed ? "Fijo" : "Variable"}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums">
                    {formatCurrency(Number(expense.amount), expense.currency)}
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge variant={STATUS_VARIANT[expense.status as ExpenseStatus]}>
                      {STATUS_LABEL[expense.status as ExpenseStatus]}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 text-right text-muted-foreground">
                    {expense.due_date ? formatDate(expense.due_date) : "-"}
                  </td>
                  <td className="px-4 py-2.5">
                    <ExpenseRowActions expenseId={expense.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
