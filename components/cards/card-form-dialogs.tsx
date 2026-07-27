"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { createCard, createInstallmentPurchase } from "@/lib/actions/cards";
import type { CardFormValues, InstallmentFormValues } from "@/lib/validations/card";
import { CardForm } from "@/components/cards/card-form";
import { InstallmentForm, type CardOption } from "@/components/cards/installment-form";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";

export function CardFormDialog() {
  const [open, setOpen] = React.useState(false);

  async function handleSubmit(values: CardFormValues) {
    const result = await createCard(values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Tarjeta agregada");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm"><Plus /> Nueva tarjeta</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Nueva tarjeta</DialogTitle></DialogHeader>
        <CardForm defaultValues={{}} onSubmit={handleSubmit} />
      </DialogContent>
    </Dialog>
  );
}

export function InstallmentFormDialog({ cards }: { cards: CardOption[] }) {
  const [open, setOpen] = React.useState(false);

  async function handleSubmit(values: InstallmentFormValues) {
    const result = await createInstallmentPurchase(values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Compra agregada");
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
        <InstallmentForm cards={cards} defaultValues={{}} onSubmit={handleSubmit} showPaidField />
      </DialogContent>
    </Dialog>
  );
}
