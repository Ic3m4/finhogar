"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { expenseSchema, type ExpenseFormValues } from "@/lib/validations/expense";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { DialogFooter } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CategoryOption {
  id: string;
  name: string;
}

export function ExpenseForm({
  categories,
  defaultValues,
  onSubmit,
  submitLabel = "Guardar gasto",
}: {
  categories: CategoryOption[];
  defaultValues: Partial<ExpenseFormValues>;
  onSubmit: (values: ExpenseFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema) as never,
    defaultValues: {
      currency: "ARS",
      status: "pendiente",
      is_fixed: false,
      expense_date: new Date().toISOString().slice(0, 10),
      ...defaultValues,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="concept">Concepto</Label>
        <Input id="concept" placeholder="Ej: Edesur, supermercado..." {...register("concept")} />
        {errors.concept && (
          <p className="text-xs text-destructive">{errors.concept.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="amount">Monto</Label>
          <Input id="amount" type="number" step="0.01" {...register("amount")} />
          {errors.amount && (
            <p className="text-xs text-destructive">{errors.amount.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label>Moneda</Label>
          <Select
            defaultValue={defaultValues.currency ?? "ARS"}
            onValueChange={(v) => setValue("currency", v as "ARS" | "USD")}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ARS">ARS</SelectItem>
              <SelectItem value="USD">USD</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Categoría</Label>
        <Select
          defaultValue={defaultValues.category_id || undefined}
          onValueChange={(v) => setValue("category_id", v)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Elegí una categoría" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="expense_date">Fecha del gasto</Label>
          <Input id="expense_date" type="date" {...register("expense_date")} />
          <p className="text-xs text-muted-foreground">Cuándo se hizo la compra/consumo.</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="due_date">Fecha de pago</Label>
          <Input id="due_date" type="date" {...register("due_date")} />
          <p className="text-xs text-muted-foreground">Cuándo vence o se paga.</p>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Estado</Label>
        <Select
          defaultValue={defaultValues.status ?? "pendiente"}
          onValueChange={(v) => setValue("status", v as ExpenseFormValues["status"])}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pendiente">Pendiente</SelectItem>
            <SelectItem value="pagado">Pagado</SelectItem>
            <SelectItem value="vencido">Vencido</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="payment_method">Método de pago</Label>
        <Input
          id="payment_method"
          placeholder="Débito, transferencia, tarjeta..."
          {...register("payment_method")}
        />
      </div>

      <div className="flex items-center justify-between rounded-md border border-input px-3 py-2">
        <div>
          <Label htmlFor="is_fixed">Gasto fijo</Label>
          <p className="text-xs text-muted-foreground">
            Se repite todos los meses (ej: Internet, alquiler).
          </p>
        </div>
        <Switch
          id="is_fixed"
          defaultChecked={defaultValues.is_fixed ?? false}
          onCheckedChange={(checked) => setValue("is_fixed", checked)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Comentarios</Label>
        <Input id="notes" placeholder="Opcional" {...register("notes")} />
      </div>

      <DialogFooter>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando..." : submitLabel}
        </Button>
      </DialogFooter>
    </form>
  );
}
