"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { loanSchema, type LoanFormValues } from "@/lib/validations/loan";
import { createLoan } from "@/lib/actions/loans";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

export function LoanFormDialog() {
  const [open, setOpen] = React.useState(false);
  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } =
    useForm<LoanFormValues>({
      resolver: zodResolver(loanSchema) as never,
      defaultValues: { currency: "USD", interest_rate: 0 },
    });

  async function onSubmit(values: LoanFormValues) {
    const result = await createLoan(values);
    if (result?.error) return toast.error(result.error);
    toast.success("Préstamo creado con su cronograma de cuotas");
    reset();
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm"><Plus /> Nuevo préstamo</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Nuevo préstamo</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Nombre</Label>
            <Input id="name" placeholder="Préstamo casa" {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="principal_amount">Monto total</Label>
              <Input id="principal_amount" type="number" step="0.01" {...register("principal_amount")} />
              {errors.principal_amount && <p className="text-xs text-destructive">{errors.principal_amount.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Moneda</Label>
              <Select defaultValue="USD" onValueChange={(v) => setValue("currency", v as "ARS" | "USD")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="ARS">ARS</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="term_months">Cantidad de cuotas</Label>
              <Input id="term_months" type="number" min={1} {...register("term_months")} />
              {errors.term_months && <p className="text-xs text-destructive">{errors.term_months.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="start_date">Fecha de inicio</Label>
              <Input id="start_date" type="date" {...register("start_date")} />
              {errors.start_date && <p className="text-xs text-destructive">{errors.start_date.message}</p>}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            El cronograma de cuotas se genera automáticamente en partes iguales a partir de la fecha de inicio.
          </p>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Guardando..." : "Crear préstamo"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
