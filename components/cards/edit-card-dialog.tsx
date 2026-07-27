"use client";

import { toast } from "sonner";
import { updateCard } from "@/lib/actions/cards";
import type { CardFormValues } from "@/lib/validations/card";
import { CardForm } from "@/components/cards/card-form";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

export interface EditableCard {
  id: string;
  name: string;
  bank: string | null;
  closing_day: number | null;
  due_day: number | null;
}

export function EditCardDialog({
  card,
  open,
  onOpenChange,
}: {
  card: EditableCard;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  async function handleSubmit(values: CardFormValues) {
    const result = await updateCard(card.id, values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Tarjeta actualizada");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Editar tarjeta</DialogTitle></DialogHeader>
        <CardForm
          defaultValues={{
            name: card.name,
            bank: card.bank ?? "",
            closing_day: card.closing_day ?? undefined,
            due_day: card.due_day ?? undefined,
          }}
          onSubmit={handleSubmit}
          submitLabel="Guardar cambios"
        />
      </DialogContent>
    </Dialog>
  );
}
