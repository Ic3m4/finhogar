"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { createLoan } from "@/lib/actions/loans";
import type { LoanFormValues } from "@/lib/validations/loan";
import { LoanForm } from "@/components/loans/loan-form";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";

export function LoanFormDialog() {
  const [open, setOpen] = React.useState(false);

  async function handleSubmit(values: LoanFormValues) {
    const result = await createLoan(values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Préstamo creado con su cronograma de cuotas");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm"><Plus /> Nuevo préstamo</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Nuevo préstamo</DialogTitle></DialogHeader>
        <LoanForm
          defaultValues={{}}
          onSubmit={handleSubmit}
          helpText="El cronograma de cuotas se genera automáticamente en partes iguales a partir de la fecha de inicio."
        />
      </DialogContent>
    </Dialog>
  );
}
