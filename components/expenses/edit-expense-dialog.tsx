"use client";

import { toast } from "sonner";
import { updateExpense } from "@/lib/actions/expenses";
import type { ExpenseFormValues } from "@/lib/validations/expense";
import { ExpenseForm } from "@/components/expenses/expense-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CategoryOption {
  id: string;
  name: string;
}

interface MemberOption {
  user_id: string;
  display_name: string | null;
}

export interface EditableExpense {
  id: string;
  concept: string;
  amount: number;
  currency: string;
  category_id: string | null;
  expense_date: string;
  due_date: string | null;
  status: "pendiente" | "pagado" | "vencido";
  payment_method: string | null;
  notes: string | null;
  is_fixed: boolean;
  responsible_user_id: string | null;
  is_split: boolean;
  split_percentage: number;
}

export function EditExpenseDialog({
  expense,
  categories,
  members,
  open,
  onOpenChange,
}: {
  expense: EditableExpense;
  categories: CategoryOption[];
  members: MemberOption[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  async function handleSubmit(values: ExpenseFormValues) {
    const result = await updateExpense(expense.id, values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Gasto actualizado");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar gasto</DialogTitle>
        </DialogHeader>
        <ExpenseForm
          categories={categories}
          members={members}
          defaultValues={{
            concept: expense.concept,
            amount: expense.amount,
            currency: expense.currency as "ARS" | "USD",
            category_id: expense.category_id ?? "",
            expense_date: expense.expense_date,
            due_date: expense.due_date ?? "",
            status: expense.status,
            payment_method: expense.payment_method ?? "",
            notes: expense.notes ?? "",
            is_fixed: expense.is_fixed,
            responsible_user_id: expense.responsible_user_id ?? "",
            is_split: expense.is_split,
            split_percentage: expense.split_percentage,
          }}
          onSubmit={handleSubmit}
          submitLabel="Guardar cambios"
        />
      </DialogContent>
    </Dialog>
  );
}
