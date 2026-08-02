"use client";

import * as React from "react";
import { Check, Users, User } from "lucide-react";
import { toast } from "sonner";
import { cn, formatCurrency } from "@/lib/utils";
import { markExpenseAsPaid, markExpenseAsPending } from "@/lib/actions/expenses";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

export interface GridCell {
  expenseId: string;
  amount: number;
  status: "pendiente" | "pagado" | "vencido";
  paidFrom: "conjunta" | "individual" | null;
}

export interface MonthlyGridProps {
  concepts: string[];
  months: string[];
  cells: (GridCell | null)[][]; // [monthIndex][conceptIndex]
  monthTotals: number[];
}

function CellButton({ cell }: { cell: GridCell | null }) {
  const [open, setOpen] = React.useState(false);

  if (!cell) {
    return (
      <td className="px-2 py-1.5 text-center text-xs text-muted-foreground/50 bg-muted/20">
        —
      </td>
    );
  }

  const isPaid = cell.status === "pagado";
  const isVencido = cell.status === "vencido" || (!isPaid && false);

  async function handlePay(account: "conjunta" | "individual") {
    const res = await markExpenseAsPaid(cell!.expenseId, account);
    if (res?.error) toast.error(res.error);
    else toast.success("Marcado como pagado");
    setOpen(false);
  }

  async function handleUnpay() {
    const res = await markExpenseAsPending(cell!.expenseId);
    if (res?.error) toast.error(res.error);
    else toast.success("Marcado como pendiente");
    setOpen(false);
  }

  return (
    <td className="p-0.5">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            className={cn(
              "w-full rounded-md px-2 py-1.5 text-xs tabular-nums flex items-center justify-center gap-1 transition-colors",
              isPaid && cell.paidFrom === "conjunta" && "bg-success/30 text-success",
              isPaid && cell.paidFrom === "individual" && "bg-success/15 text-success",
              isPaid && !cell.paidFrom && "bg-success/25 text-success",
              !isPaid && isVencido && "bg-destructive/20 text-destructive",
              !isPaid && !isVencido && "bg-warning/20 text-warning",
            )}
          >
            {isPaid && (cell.paidFrom === "conjunta" ? <Users className="h-3 w-3" /> : cell.paidFrom === "individual" ? <User className="h-3 w-3" /> : <Check className="h-3 w-3" />)}
            {formatCurrency(cell.amount).replace("ARS", "").trim()}
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-56 p-2">
          <p className="text-xs text-muted-foreground px-1 pb-2">
            {formatCurrency(cell.amount)}
          </p>
          <div className="space-y-1">
            <Button
              size="sm"
              variant="outline"
              className="w-full justify-start"
              onClick={() => handlePay("conjunta")}
            >
              <Users className="h-3.5 w-3.5" /> Pagado — cuenta conjunta
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="w-full justify-start"
              onClick={() => handlePay("individual")}
            >
              <User className="h-3.5 w-3.5" /> Pagado — individual
            </Button>
            {isPaid && (
              <Button size="sm" variant="ghost" className="w-full justify-start" onClick={handleUnpay}>
                Marcar como pendiente
              </Button>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </td>
  );
}

export function MonthlyGrid({ concepts, months, cells, monthTotals }: MonthlyGridProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs border-separate border-spacing-0">
        <thead>
          <tr>
            <th className="sticky left-0 bg-card px-2 py-2 text-left font-medium text-muted-foreground">Mes</th>
            {concepts.map((c) => (
              <th key={c} className="px-2 py-2 text-center font-medium text-muted-foreground whitespace-nowrap">
                {c}
              </th>
            ))}
            <th className="px-2 py-2 text-right font-medium text-muted-foreground">Total</th>
          </tr>
        </thead>
        <tbody>
          {months.map((month, mIdx) => (
            <tr key={month} className="border-t border-border">
              <td className="sticky left-0 bg-card px-2 py-1.5 font-medium whitespace-nowrap">{month}</td>
              {concepts.map((_, cIdx) => (
                <CellButton key={cIdx} cell={cells[mIdx]?.[cIdx] ?? null} />
              ))}
              <td className="px-2 py-1.5 text-right font-medium tabular-nums">
                {formatCurrency(monthTotals[mIdx])}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground px-2">
        <span className="flex items-center gap-1"><Users className="h-3 w-3 text-success" /> Cuenta conjunta</span>
        <span className="flex items-center gap-1"><User className="h-3 w-3 text-success" /> Individual</span>
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-warning/40" /> Pendiente</span>
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-destructive/30" /> Vencido</span>
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-muted" /> Sin cargar</span>
      </div>
    </div>
  );
}
