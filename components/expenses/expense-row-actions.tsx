"use client";

import * as React from "react";
import { MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { markExpenseAsPaid, deleteExpense } from "@/lib/actions/expenses";
import { EditExpenseDialog, type EditableExpense } from "@/components/expenses/edit-expense-dialog";

interface CategoryOption {
  id: string;
  name: string;
}

interface MemberOption {
  user_id: string;
  display_name: string | null;
}

export function ExpenseRowActions({
  expense,
  categories,
  members,
}: {
  expense: EditableExpense;
  categories: CategoryOption[];
  members: MemberOption[];
}) {
  const [editOpen, setEditOpen] = React.useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Acciones">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setEditOpen(true)}>Editar</DropdownMenuItem>
          <DropdownMenuItem
            onClick={async () => {
              const res = await markExpenseAsPaid(expense.id);
              if (res?.error) toast.error(res.error);
              else toast.success("Marcado como pagado");
            }}
          >
            Marcar como pagado
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={async () => {
              const res = await deleteExpense(expense.id);
              if (res?.error) toast.error(res.error);
              else toast.success("Gasto eliminado");
            }}
          >
            Eliminar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditExpenseDialog
        expense={expense}
        categories={categories}
        members={members}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
    </>
  );
}
