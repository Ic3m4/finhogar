"use client";

import * as React from "react";
import { Check, AlertTriangle, Circle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { markExpenseAsPaid } from "@/lib/actions/expenses";
import { EditExpenseDialog, type EditableExpense } from "@/components/expenses/edit-expense-dialog";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

interface CategoryOption {
  id: string;
  name: string;
}

interface MemberOption {
  user_id: string;
  display_name: string | null;
}

export interface MonthStatusItem {
  kind: "expense" | "service";
  id: string;
  concept: string;
  amount: number | null;
  currency: string;
  due_date: string | null;
  responsable: string;
  displayStatus: "pagado" | "vence_pronto" | "vencido" | "pendiente" | "no_corresponde";
  statusLabel: string;
  expense?: EditableExpense;
}

const STATUS_STYLES: Record<MonthStatusItem["displayStatus"], string> = {
  pagado: "text-success",
  vence_pronto: "text-warning",
  vencido: "text-destructive",
  pendiente: "text-warning",
  no_corresponde: "text-muted-foreground",
};

function StatusIcon({ status }: { status: MonthStatusItem["displayStatus"] }) {
  if (status === "pagado") return <Check className="h-4 w-4 text-success shrink-0" />;
  if (status === "no_corresponde") return <Circle className="h-4 w-4 text-muted-foreground shrink-0" />;
  return <AlertTriangle className={cn("h-4 w-4 shrink-0", STATUS_STYLES[status])} />;
}

export function MonthStatusList({
  items,
  categories,
  members,
}: {
  items: MonthStatusItem[];
  categories: CategoryOption[];
  members: MemberOption[];
}) {
  const [editing, setEditing] = React.useState<EditableExpense | null>(null);

  return (
    <div className="divide-y divide-border">
      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-3 py-2.5">
          <StatusIcon status={item.displayStatus} />
          <div className="min-w-0 flex-1">
            <p className={cn("text-sm truncate", item.displayStatus === "no_corresponde" && "text-muted-foreground")}>
              {item.concept}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {item.responsable}
              {item.due_date ? ` · ${formatDate(item.due_date)}` : ""}
            </p>
          </div>
          {item.amount != null && (
            <span className="text-sm tabular-nums shrink-0">
              {formatCurrency(item.amount, item.currency)}
            </span>
          )}
          <Badge
            variant={
              item.displayStatus === "pagado"
                ? "success"
                : item.displayStatus === "vencido"
                  ? "destructive"
                  : item.displayStatus === "no_corresponde"
                    ? "outline"
                    : "warning"
            }
            className="shrink-0"
          >
            {item.statusLabel}
          </Badge>
          {item.kind === "expense" && item.expense && (
            <div className="flex items-center gap-1 shrink-0">
              {item.displayStatus !== "pagado" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    const res = await markExpenseAsPaid(item.id);
                    if (res?.error) toast.error(res.error);
                    else toast.success("Marcado como pagado");
                  }}
                >
                  Pagar
                </Button>
              )}
              <Button size="sm" variant="ghost" onClick={() => setEditing(item.expense!)}>
                Editar
              </Button>
            </div>
          )}
        </div>
      ))}

      {editing && (
        <EditExpenseDialog
          expense={editing}
          categories={categories}
          members={members}
          open={!!editing}
          onOpenChange={(open) => !open && setEditing(null)}
        />
      )}
    </div>
  );
}
