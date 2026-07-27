"use client";

import * as React from "react";
import { Pencil } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RegisterLoanPaymentButton } from "@/components/loans/register-loan-payment-button";
import { EditLoanDialog, type EditableLoan } from "@/components/loans/edit-loan-dialog";
import { formatCurrency, formatDate } from "@/lib/utils";

interface Payment {
  id: string;
  installment_number: number;
  due_date: string | null;
  amount: number | null;
  status: string;
}

export function LoanCard({ loan, payments }: { loan: EditableLoan; payments: Payment[] }) {
  const [editOpen, setEditOpen] = React.useState(false);

  const sorted = [...payments].sort((a, b) => a.installment_number - b.installment_number);
  const paid = sorted.filter((p) => p.status === "pagado").length;
  const pendingAmount = sorted
    .filter((p) => p.status !== "pagado")
    .reduce((s, p) => s + Number(p.amount ?? 0), 0);
  const nextPayments = sorted.filter((p) => p.status !== "pagado").slice(0, 6);

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <p className="text-sm font-medium">{loan.name}</p>
          <p className="text-xs text-muted-foreground">
            {formatCurrency(loan.principal_amount, loan.currency)} en {loan.term_months} cuotas
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="warning">Pendiente: {formatCurrency(pendingAmount, loan.currency)}</Badge>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditOpen(true)}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <Progress value={(paid / loan.term_months) * 100} />
      <p className="text-xs text-muted-foreground">
        {paid}/{loan.term_months} cuotas pagadas
      </p>

      {nextPayments.length > 0 && (
        <div className="divide-y divide-border rounded-lg border border-border">
          {nextPayments.map((p) => (
            <div key={p.id} className="flex items-center justify-between px-3 py-2 text-sm">
              <span>
                Cuota {p.installment_number}
                {p.due_date ? ` · vence ${formatDate(p.due_date)}` : ""}
              </span>
              <div className="flex items-center gap-3">
                <span className="text-muted-foreground tabular-nums">
                  {formatCurrency(Number(p.amount ?? 0), loan.currency)}
                </span>
                <RegisterLoanPaymentButton
                  paymentId={p.id}
                  scheduledAmount={Number(p.amount ?? 0)}
                  installmentNumber={p.installment_number}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <EditLoanDialog loan={loan} open={editOpen} onOpenChange={setEditOpen} />
    </Card>
  );
}
