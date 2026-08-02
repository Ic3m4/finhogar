"use client";

import * as React from "react";
import { Check, Users, User } from "lucide-react";
import { toast } from "sonner";
import { cn, formatCurrency } from "@/lib/utils";
import { setGridCellPayment } from "@/lib/actions/monthly-grid";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface GridCell {
  amount: number | null;
  status: "pendiente" | "pagado";
  paidFrom: "conjunta" | "individual" | null;
  responsibleUserId: string | null;
  isVencido: boolean;
}

interface MemberOption {
  user_id: string;
  display_name: string | null;
}

export interface MonthlyGridProps {
  serviceIds: string[];
  concepts: string[];
  months: string[];
  year: number;
  cells: (GridCell | null)[][]; // [monthIndex][conceptIndex]
  monthTotals: number[];
  members: MemberOption[];
}

function CellButton({
  cell,
  serviceId,
  year,
  monthIndex,
  members,
}: {
  cell: GridCell | null;
  serviceId: string;
  year: number;
  monthIndex: number;
  members: MemberOption[];
}) {
  const [open, setOpen] = React.useState(false);
  const [amount, setAmount] = React.useState(String(cell?.amount ?? ""));
  const [choosingMember, setChoosingMember] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    setAmount(String(cell?.amount ?? ""));
  }, [cell?.amount]);

  const isPaid = cell?.status === "pagado";

  async function submit(status: "pendiente" | "pagado", paidFrom: "conjunta" | "individual" | null, responsibleUserId: string | null) {
    const numeric = Number(amount);
    if (!numeric || numeric <= 0) {
      toast.error("Ingresá un monto válido");
      return;
    }
    setSaving(true);
    const res = await setGridCellPayment({
      serviceId,
      year,
      month: monthIndex,
      amount: numeric,
      status,
      paidFrom,
      responsibleUserId,
    });
    setSaving(false);
    if (res?.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Actualizado");
    setOpen(false);
    setChoosingMember(false);
  }

  return (
    <td className="p-0.5">
      <Popover open={open} onOpenChange={(v) => { setOpen(v); if (!v) setChoosingMember(false); }}>
        <PopoverTrigger asChild>
          <button
            className={cn(
              "w-full rounded-md px-2 py-1.5 text-xs tabular-nums flex items-center justify-center gap-1 transition-colors min-h-[30px]",
              !cell?.amount && "bg-muted/30 text-muted-foreground/60 hover:bg-muted/50",
              cell?.amount && !isPaid && !cell.isVencido && "bg-warning/20 text-warning hover:bg-warning/30",
              cell?.amount && !isPaid && cell.isVencido && "bg-destructive/20 text-destructive hover:bg-destructive/30",
              isPaid && cell?.paidFrom === "conjunta" && "bg-success/30 text-success hover:bg-success/40",
              isPaid && cell?.paidFrom === "individual" && "bg-success/15 text-success hover:bg-success/25",
            )}
          >
            {isPaid && (cell?.paidFrom === "conjunta" ? <Users className="h-3 w-3" /> : cell?.paidFrom === "individual" ? <User className="h-3 w-3" /> : <Check className="h-3 w-3" />)}
            {cell?.amount ? formatCurrency(cell.amount).replace("ARS", "").trim() : "—"}
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-3">
          {!choosingMember ? (
            <div className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor={`amount-${serviceId}-${monthIndex}`} className="text-xs">Monto</Label>
                <Input
                  id={`amount-${serviceId}-${monthIndex}`}
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="h-8"
                />
              </div>
              <div className="space-y-1">
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full justify-start"
                  disabled={saving}
                  onClick={() => submit("pagado", "conjunta", null)}
                >
                  <Users className="h-3.5 w-3.5" /> Pagado — cuenta conjunta
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full justify-start"
                  disabled={saving}
                  onClick={() => setChoosingMember(true)}
                >
                  <User className="h-3.5 w-3.5" /> Pagado — individual
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="w-full justify-start"
                  disabled={saving}
                  onClick={() => submit("pendiente", null, null)}
                >
                  Guardar como pendiente
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">¿Quién lo pagó?</p>
              {members.map((m) => (
                <Button
                  key={m.user_id}
                  size="sm"
                  variant="outline"
                  className="w-full justify-start"
                  disabled={saving}
                  onClick={() => submit("pagado", "individual", m.user_id)}
                >
                  {m.display_name ?? "Miembro"}
                </Button>
              ))}
              <Button size="sm" variant="ghost" className="w-full" onClick={() => setChoosingMember(false)}>
                Volver
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
    </td>
  );
}

export function MonthlyGrid({ serviceIds, concepts, months, year, cells, monthTotals, members }: MonthlyGridProps) {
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
              {serviceIds.map((serviceId, cIdx) => (
                <CellButton
                  key={serviceId}
                  cell={cells[mIdx]?.[cIdx] ?? null}
                  serviceId={serviceId}
                  year={year}
                  monthIndex={mIdx}
                  members={members}
                />
              ))}
              <td className="px-2 py-1.5 text-right font-medium tabular-nums">
                {formatCurrency(monthTotals[mIdx])}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-muted-foreground px-2">
        <span className="flex items-center gap-1"><Users className="h-3 w-3 text-success" /> Cuenta conjunta</span>
        <span className="flex items-center gap-1"><User className="h-3 w-3 text-success" /> Individual</span>
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-warning/40" /> Pendiente</span>
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-destructive/30" /> Vencido</span>
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-muted/40" /> Sin cargar (tocá para agregar)</span>
      </div>
    </div>
  );
}
