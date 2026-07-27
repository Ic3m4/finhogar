"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { installmentSchema, type InstallmentFormValues } from "@/lib/validations/card";
import { computeFirstDueDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DialogFooter } from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

export interface CardOption {
  id: string;
  name: string;
  closing_day: number | null;
  due_day: number | null;
}

export function InstallmentForm({
  cards,
  defaultValues,
  onSubmit,
  submitLabel = "Guardar compra",
  showPaidField = false,
}: {
  cards: CardOption[];
  defaultValues: Partial<InstallmentFormValues>;
  onSubmit: (values: InstallmentFormValues) => Promise<void>;
  submitLabel?: string;
  showPaidField?: boolean;
}) {
  const [suggestedDate, setSuggestedDate] = React.useState<string | null>(null);
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } =
    useForm<InstallmentFormValues>({
      resolver: zodResolver(installmentSchema) as never,
      defaultValues: { installments_total: 1, installments_paid: 0, ...defaultValues },
    });

  function handleCardChange(cardId: string) {
    setValue("card_id", cardId);
    const card = cards.find((c) => c.id === cardId);
    if (card?.closing_day && card?.due_day) {
      const due = computeFirstDueDate(card.closing_day, card.due_day);
      const iso = due.toISOString().slice(0, 10);
      setValue("first_due_date", iso);
      setSuggestedDate(iso);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Tarjeta</Label>
        <Select defaultValue={defaultValues.card_id} onValueChange={handleCardChange}>
          <SelectTrigger><SelectValue placeholder="Elegí una tarjeta" /></SelectTrigger>
          <SelectContent>
            {cards.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.card_id && <p className="text-xs text-destructive">{errors.card_id.message}</p>}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="concept">Concepto</Label>
        <Input id="concept" {...register("concept")} />
        {errors.concept && <p className="text-xs text-destructive">{errors.concept.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="total_amount">Monto total</Label>
          <Input id="total_amount" type="number" step="0.01" {...register("total_amount")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="installments_total">Cuotas totales</Label>
          <Input id="installments_total" type="number" min={1} {...register("installments_total")} />
        </div>
      </div>
      {showPaidField && (
        <div className="space-y-1.5">
          <Label htmlFor="installments_paid">Cuotas ya pagadas</Label>
          <Input id="installments_paid" type="number" min={0} {...register("installments_paid")} />
        </div>
      )}
      <div className="space-y-1.5">
        <Label htmlFor="first_due_date">Primer vencimiento</Label>
        <Input id="first_due_date" type="date" {...register("first_due_date")} />
        {suggestedDate && (
          <p className="text-xs text-muted-foreground">
            Calculado según el cierre/vencimiento de la tarjeta — lo podés ajustar si hace falta.
          </p>
        )}
      </div>
      <DialogFooter>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando..." : submitLabel}
        </Button>
      </DialogFooter>
    </form>
  );
}
