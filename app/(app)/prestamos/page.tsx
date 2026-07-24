import { Landmark } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/shared/empty-state";
import { LoanFormDialog } from "@/components/loans/loan-form-dialog";
import { RegisterLoanPaymentButton } from "@/components/loans/register-loan-payment-button";
import { FxRateBadge } from "@/components/loans/fx-rate-badge";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function PrestamosPage() {
  const { householdId } = await getCurrentHousehold();
  if (!householdId) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("loans")
    .select("id, name, principal_amount, currency, term_months, start_date, loan_payments(id, installment_number, due_date, amount, status)")
    .eq("household_id", householdId)
    .order("name");

  type Payment = { id: string; installment_number: number; due_date: string | null; amount: number | null; status: string };
  type LoanRow = {
    id: string;
    name: string;
    principal_amount: number;
    currency: string;
    term_months: number;
    start_date: string | null;
    loan_payments: Payment[];
  };
  const loans = (data ?? []) as unknown as LoanRow[];

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-lg font-medium">Préstamos</h1>
          <p className="text-sm text-muted-foreground">
            Cronograma de amortización y saldo pendiente.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <FxRateBadge />
          <LoanFormDialog />
        </div>
      </div>

      {loans.length === 0 ? (
        <Card><EmptyState icon={Landmark} title="Todavía no cargaste préstamos" description="Creá tu primer préstamo y el cronograma de cuotas se genera solo." /></Card>
      ) : (
        <div className="space-y-4">
          {loans.map((loan) => {
            const payments = [...loan.loan_payments].sort(
              (a, b) => a.installment_number - b.installment_number,
            );
            const paid = payments.filter((p) => p.status === "pagado").length;
            const pendingAmount = payments
              .filter((p) => p.status !== "pagado")
              .reduce((s, p) => s + Number(p.amount ?? 0), 0);
            const nextPayments = payments.filter((p) => p.status !== "pagado").slice(0, 6);

            return (
              <Card key={loan.id} className="p-5 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <p className="text-sm font-medium">{loan.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatCurrency(loan.principal_amount, loan.currency)} en {loan.term_months} cuotas
                    </p>
                  </div>
                  <Badge variant="warning">
                    Pendiente: {formatCurrency(pendingAmount, loan.currency)}
                  </Badge>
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
                          <RegisterLoanPaymentButton paymentId={p.id} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
