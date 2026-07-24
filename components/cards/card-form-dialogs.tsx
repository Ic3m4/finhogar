"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { cardSchema, installmentSchema, type CardFormValues, type InstallmentFormValues } from "@/lib/validations/card";
import { createCard, createInstallmentPurchase } from "@/lib/actions/cards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

export function CardFormDialog() {
  const [open, setOpen] = React.useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<CardFormValues>({ resolver: zodResolver(cardSchema) as never });

  async function onSubmit(values: CardFormValues) {
    const result = await createCard(values);
    if (result?.error) return toast.error(result.error);
    toast.success("Tarjeta agregada");
    reset();
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm"><Plus /> Nueva tarjeta</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Nueva tarjeta</DialogTitle></DialogHeader>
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
              {isSubmitting ? "Guardando..." : "Guardar tarjeta"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function InstallmentFormDialog({
  cards,
}: {
  cards: { id: string; name: string }[];
}) {
  const [open, setOpen] = React.useState(false);
  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } =
    useForm<InstallmentFormValues>({
      resolver: zodResolver(installmentSchema) as never,
      defaultValues: { installments_total: 1 },
    });

  async function onSubmit(values: InstallmentFormValues) {
    const result = await createInstallmentPurchase(values);
    if (result?.error) return toast.error(result.error);
    toast.success("Compra agregada");
    reset();
    setOpen(false);
  }

  if (cards.length === 0) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm"><Plus /> Nueva compra en cuotas</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Nueva compra en cuotas</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Tarjeta</Label>
            <Select onValueChange={(v) => setValue("card_id", v)}>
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
              <Label htmlFor="installments_total">Cuotas</Label>
              <Input id="installments_total" type="number" min={1} {...register("installments_total")} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="first_due_date">Primer vencimiento</Label>
            <Input id="first_due_date" type="date" {...register("first_due_date")} />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Guardando..." : "Guardar compra"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
