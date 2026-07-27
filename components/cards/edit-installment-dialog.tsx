"use client";

import { toast } from "sonner";
import { updateInstallmentPurchase, deleteInstallmentPurchase } from "@/lib/actions/cards";
import type { InstallmentFormValues } from "@/lib/validations/card";
import { InstallmentForm, type CardOption } from "@/components/cards/installment-form";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

export interface EditableInstallment {
  id: string;
  card_id: string;
  concept: string;
  total_amount: number;
  installments_total: number;
  installments_paid: number;
  first_due_date: string | null;
  category_id: string | null;
}

export function EditInstallmentDialog({
  installment,
  cards,
  open,
  onOpenChange,
}: {
  installment: EditableInstallment;
  cards: CardOption[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  async function handleSubmit(values: InstallmentFormValues) {
    const result = await updateInstallmentPurchase(installment.id, values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Compra actualizada");
    onOpenChange(false);
  }

  async function handleDelete() {
    const result = await deleteInstallmentPurchase(installment.id);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Compra eliminada");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Editar compra en cuotas</DialogTitle></DialogHeader>
        <InstallmentForm
          cards={cards}
          defaultValues={{
            card_id: installment.card_id,
            concept: installment.concept,
            total_amount: installment.total_amount,
            installments_total: installment.installments_total,
            installments_paid: installment.installments_paid,
            first_due_date: installment.first_due_date ?? "",
            category_id: installment.category_id ?? "",
          }}
          onSubmit={handleSubmit}
          submitLabel="Guardar cambios"
          showPaidField
        />
        <Button variant="ghost" className="text-destructive w-full" onClick={handleDelete}>
          Eliminar esta compra
        </Button>
      </DialogContent>
    </Dialog>
  );
}
