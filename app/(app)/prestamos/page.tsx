import { Landmark } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { LoanFormDialog } from "@/components/loans/loan-form-dialog";
import { LoanCard } from "@/components/loans/loan-card";
import { FxRateBadge } from "@/components/loans/fx-rate-badge";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";

export default async function PrestamosPage() {
  const { householdId } = await getCurrentHousehold();
  if (!householdId) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("loans")
    .select("id, name, principal_amount, currency, interest_rate, term_months, start_date, loan_payments(id, installment_number, due_date, amount, status)")
    .eq("household_id", householdId)
    .order("name");

  type Payment = { id: string; installment_number: number; due_date: string | null; amount: number | null; status: string };
  type LoanRow = {
    id: string;
    name: string;
    principal_amount: number;
    currency: string;
    interest_rate: number;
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
          {loans.map((loan) => (
            <LoanCard
              key={loan.id}
              loan={{
                id: loan.id,
                name: loan.name,
                principal_amount: loan.principal_amount,
                currency: loan.currency,
                interest_rate: loan.interest_rate,
                term_months: loan.term_months,
                start_date: loan.start_date,
              }}
              payments={loan.loan_payments}
            />
          ))}
        </div>
      )}
    </div>
  );
}
