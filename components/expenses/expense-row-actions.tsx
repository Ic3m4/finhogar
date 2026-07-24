"use client";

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

export function ExpenseRowActions({ expenseId }: { expenseId: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Acciones">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={async () => {
            const res = await markExpenseAsPaid(expenseId);
            if (res?.error) toast.error(res.error);
            else toast.success("Marcado como pagado");
          }}
        >
          Marcar como pagado
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onClick={async () => {
            const res = await deleteExpense(expenseId);
            if (res?.error) toast.error(res.error);
            else toast.success("Gasto eliminado");
          }}
        >
          Eliminar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
