import Link from "next/link";
import { Receipt } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExpenseFormDialog } from "@/components/expenses/expense-form-dialog";
import { ExpenseRowActions } from "@/components/expenses/expense-row-actions";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate, MONTHS_ES } from "@/lib/utils";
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
  searchParams: Promise<{ tipo?: string; categoria?: string; estado?: string; mes?: string }>;
}) {
  const { tipo, categoria, estado, mes } = await searchParams;
  const { householdId, members } = await getCurrentHousehold();

  if (!householdId) {
    return <p className="text-sm text-muted-foreground">Configurá tu hogar primero.</p>;
  }

  const supabase = await createClient();

  const [{ data: expensesRaw }, { data: categories }] = await Promise.all([
    supabase
      .from("expenses")
      .select(
        "id, concept, amount, currency, status, due_date, expense_date, is_fixed, category_id, payment_method, notes, responsible_user_id, categories(name, icon), expense_splits(user_id, percentage)",
      )
      .eq("household_id", householdId)
      .order("expense_date", { ascending: false })
      .limit(300),
    supabase
      .from("categories")
      .select("id, name")
      .eq("household_id", householdId)
      .order("name"),
  ]);

  type Split = { user_id: string; percentage: number };
  type ExpenseRow = {
    id: string;
    concept: string;
    amount: number;
    currency: string;
    status: ExpenseStatus;
    due_date: string | null;
    expense_date: string;
    is_fixed: boolean;
    category_id: string | null;
    payment_method: string | null;
    notes: string | null;
    responsible_user_id: string | null;
    categories: { name: string; icon: string | null } | null;
    expense_splits: Split[];
  };

  const allExpenses = (expensesRaw ?? []) as unknown as ExpenseRow[];

  const expenses = allExpenses.filter((e) => {
    if (tipo === "fijo" && !e.is_fixed) return false;
    if (tipo === "variable" && e.is_fixed) return false;
    if (categoria && e.category_id !== categoria) return false;
    if (estado && e.status !== estado) return false;
    if (mes && (new Date(e.expense_date).getMonth() + 1).toString().padStart(2, "0") !== mes) {
      return false;
    }
    return true;
  });

  function buildHref(overrides: Record<string, string | undefined>) {
    const params = new URLSearchParams();
    const merged = { tipo, categoria, estado, mes, ...overrides };
    Object.entries(merged).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    const qs = params.toString();
    return qs ? `/gastos?${qs}` : "/gastos";
  }

  function memberName(userId: string | null) {
    return members.find((m) => m.user_id === userId)?.display_name ?? "Sin asignar";
  }

  function responsableLabel(expense: ExpenseRow) {
    if (expense.expense_splits.length === 2) {
      return expense.expense_splits
        .map((s) => `${memberName(s.user_id)} ${s.percentage}%`)
        .join(" / ");
    }
    return memberName(expense.responsible_user_id);
  }

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium">Gastos mensuales</h1>
          <p className="text-sm text-muted-foreground">
            Servicios, auto y gastos extraordinarios en un solo lugar.
          </p>
        </div>
        <ExpenseFormDialog categories={categories ?? []} members={members} />
      </div>

      {(tipo || categoria || estado || mes) && (
        <div className="rounded-lg border border-border bg-muted/40 px-4 py-3 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {expenses.length} gasto{expenses.length !== 1 ? "s" : ""} filtrado{expenses.length !== 1 ? "s" : ""}
          </span>
          <span className="text-base font-medium tabular-nums">
            Total: {formatCurrency(expenses.reduce((s, e) => s + Number(e.amount), 0))}
          </span>
        </div>
      )}

      <div className="flex flex-wrap gap-2 items-center">
        <div className="flex gap-1">
          <Button variant={!tipo ? "secondary" : "ghost"} size="sm" asChild>
            <Link href={buildHref({ tipo: undefined })}>Todos</Link>
          </Button>
          <Button variant={tipo === "fijo" ? "secondary" : "ghost"} size="sm" asChild>
            <Link href={buildHref({ tipo: "fijo" })}>Fijos</Link>
          </Button>
          <Button variant={tipo === "variable" ? "secondary" : "ghost"} size="sm" asChild>
            <Link href={buildHref({ tipo: "variable" })}>Variables</Link>
          </Button>
        </div>

        <form className="flex flex-wrap gap-2" action="/gastos" method="GET">
          {tipo && <input type="hidden" name="tipo" value={tipo} />}
          <select
            name="categoria"
            defaultValue={categoria ?? ""}
            className="h-8 rounded-md border border-input bg-transparent px-2 text-xs"
          >
            <option value="">Todas las categorías</option>
            {(categories ?? []).map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select
            name="estado"
            defaultValue={estado ?? ""}
            className="h-8 rounded-md border border-input bg-transparent px-2 text-xs"
          >
            <option value="">Todos los estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="pagado">Pagado</option>
            <option value="vencido">Vencido</option>
          </select>
          <select
            name="mes"
            defaultValue={mes ?? ""}
            className="h-8 rounded-md border border-input bg-transparent px-2 text-xs"
          >
            <option value="">Todos los meses</option>
            {MONTHS_ES.map((m, idx) => (
              <option key={m} value={String(idx + 1).padStart(2, "0")}>{m}</option>
            ))}
          </select>
          <Button type="submit" variant="outline" size="sm">Filtrar</Button>
          {(categoria || estado || mes) && (
            <Button variant="ghost" size="sm" asChild>
              <Link href={buildHref({ categoria: undefined, estado: undefined, mes: undefined })}>
                Limpiar
              </Link>
            </Button>
          )}
        </form>
      </div>

      <Card className="overflow-hidden">
        {expenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
            <Receipt className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm font-medium">
              {allExpenses.length === 0 ? "Todavía no cargaste gastos" : "Ningún gasto coincide con el filtro"}
            </p>
            <p className="text-sm text-muted-foreground max-w-xs">
              {allExpenses.length === 0
                ? 'Agregá el primero con el botón "Nuevo gasto".'
                : "Probá con otro filtro o limpiá la búsqueda."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-left text-muted-foreground">
                  <th className="px-4 py-2.5 font-medium">Concepto</th>
                  <th className="px-4 py-2.5 font-medium">Categoría</th>
                  <th className="px-4 py-2.5 font-medium">Responsable</th>
                  <th className="px-4 py-2.5 font-medium">Tipo</th>
                  <th className="px-4 py-2.5 font-medium text-right">Monto</th>
                  <th className="px-4 py-2.5 font-medium">Estado</th>
                  <th className="px-4 py-2.5 font-medium text-right">Fecha gasto</th>
                  <th className="px-4 py-2.5 font-medium text-right">Fecha pago</th>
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
                    <td className="px-4 py-2.5 text-muted-foreground whitespace-nowrap">
                      {responsableLabel(expense)}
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
                      <Badge variant={STATUS_VARIANT[expense.status]}>
                        {STATUS_LABEL[expense.status]}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-right text-muted-foreground">
                      {formatDate(expense.expense_date)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-muted-foreground">
                      {expense.due_date ? formatDate(expense.due_date) : "-"}
                    </td>
                    <td className="px-4 py-2.5">
                      <ExpenseRowActions
                        expense={{
                          ...expense,
                          is_split: expense.expense_splits.length === 2,
                          split_percentage:
                            expense.expense_splits.find((s) => s.user_id === expense.responsible_user_id)
                              ?.percentage ?? 50,
                        }}
                        categories={categories ?? []}
                        members={members}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
