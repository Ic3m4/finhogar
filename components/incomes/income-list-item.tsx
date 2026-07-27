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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { IncomeForm } from "@/components/incomes/income-form";
import { updateIncome, deleteIncome } from "@/lib/actions/incomes";
import type { IncomeFormValues } from "@/lib/validations/income";
import { formatCurrency, formatDate } from "@/lib/utils";

export interface IncomeRow {
  id: string;
  source: string;
  amount: number;
  currency: string;
  income_date: string;
  user_id: string | null;
  notes: string | null;
}

interface MemberOption {
  user_id: string;
  display_name: string | null;
}

export function IncomeListItem({
  income,
  members,
}: {
  income: IncomeRow;
  members: MemberOption[];
}) {
  const [editOpen, setEditOpen] = React.useState(false);
  const memberName =
    members.find((m) => m.user_id === income.user_id)?.display_name ?? "Sin asignar";

  async function handleSubmit(values: IncomeFormValues) {
    const result = await updateIncome(income.id, values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Ingreso actualizado");
    setEditOpen(false);
  }

  return (
    <div className="flex items-center justify-between px-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium truncate">{income.source}</p>
        <p className="text-xs text-muted-foreground">
          {memberName} · {formatDate(income.income_date)}
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <span className="text-sm tabular-nums text-success">
          + {formatCurrency(Number(income.amount), income.currency)}
        </span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Acciones">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setEditOpen(true)}>Editar</DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={async () => {
                const res = await deleteIncome(income.id);
                if (res?.error) toast.error(res.error);
                else toast.success("Ingreso eliminado");
              }}
            >
              Eliminar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Editar ingreso</DialogTitle></DialogHeader>
          <IncomeForm
            members={members}
            defaultValues={{
              source: income.source,
              amount: income.amount,
              currency: income.currency as "ARS" | "USD",
              income_date: income.income_date,
              user_id: income.user_id ?? "",
              notes: income.notes ?? "",
            }}
            onSubmit={handleSubmit}
            submitLabel="Guardar cambios"
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
