"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarPlus } from "lucide-react";
import { toast } from "sonner";
import {
  generateExpensesSchema,
  type GenerateExpensesFormValues,
} from "@/lib/validations/service";
import { generateServiceExpenses } from "@/lib/actions/services";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";

export function GenerateServiceExpensesDialog({
  serviceId,
  serviceName,
  defaultAmount,
}: {
  serviceId: string;
  serviceName: string;
  defaultAmount: number | null;
}) {
  const [open, setOpen] = React.useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<GenerateExpensesFormValues>({
      resolver: zodResolver(generateExpensesSchema) as never,
      defaultValues: { amount: defaultAmount ?? undefined, months: 12 },
    });

  async function onSubmit(values: GenerateExpensesFormValues) {
    const result = await generateServiceExpenses(serviceId, values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success(`Se cargaron ${result.count} gastos de "${serviceName}" en Gastos mensuales`);
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-7 w-7" title="Generar gastos mensuales">
          <CalendarPlus className="h-3.5 w-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Generar gastos mensuales de &ldquo;{serviceName}&rdquo;</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Esto carga un gasto fijo por cada mes en la sección de Gastos, con este monto.
            Si el monto varía mes a mes (como la luz o el gas), después podés editar cada gasto
            individualmente con el valor real de esa factura.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="amount">Monto mensual</Label>
              <Input id="amount" type="number" step="0.01" {...register("amount")} />
              {errors.amount && <p className="text-xs text-destructive">{errors.amount.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="months">Cantidad de meses</Label>
              <Input id="months" type="number" min={1} max={24} {...register("months")} />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Generando..." : "Generar gastos"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
