"use client";

import { toast } from "sonner";
import { updateLoan } from "@/lib/actions/loans";
import type { LoanFormValues } from "@/lib/validations/loan";
import { LoanForm } from "@/components/loans/loan-form";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

export interface EditableLoan {
  id: string;
  name: string;
  principal_amount: number;
  currency: string;
  interest_rate: number;
  term_months: number;
  start_date: string | null;
}

export function EditLoanDialog({
  loan,
  open,
  onOpenChange,
}: {
  loan: EditableLoan;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  async function handleSubmit(values: LoanFormValues) {
    const result = await updateLoan(loan.id, values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Préstamo actualizado");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Editar préstamo</DialogTitle></DialogHeader>
        <LoanForm
          defaultValues={{
            name: loan.name,
            principal_amount: loan.principal_amount,
            currency: loan.currency as "ARS" | "USD",
            interest_rate: loan.interest_rate,
            term_months: loan.term_months,
            start_date: loan.start_date ?? "",
          }}
          onSubmit={handleSubmit}
          submitLabel="Guardar cambios"
          helpText="Ojo: cambiar la cantidad de cuotas no regenera el cronograma ya creado."
        />
      </DialogContent>
    </Dialog>
  );
}
