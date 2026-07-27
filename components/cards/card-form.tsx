"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cardSchema, type CardFormValues } from "@/lib/validations/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DialogFooter } from "@/components/ui/dialog";

export function CardForm({
  defaultValues,
  onSubmit,
  submitLabel = "Guardar tarjeta",
}: {
  defaultValues: Partial<CardFormValues>;
  onSubmit: (values: CardFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<CardFormValues>({ resolver: zodResolver(cardSchema) as never, defaultValues });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="name">Nombre</Label>
        <Input id="name" placeholder="Visa, Mastercard..." {...register("name")} />
        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="bank">Banco</Label>
        <Input id="bank" {...register("bank")} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="closing_day">Día de cierre</Label>
          <Input id="closing_day" type="number" min={1} max={31} {...register("closing_day")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="due_day">Día de vencimiento</Label>
          <Input id="due_day" type="number" min={1} max={31} {...register("due_day")} />
        </div>
      </div>
      <DialogFooter>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando..." : submitLabel}
        </Button>
      </DialogFooter>
    </form>
  );
}
