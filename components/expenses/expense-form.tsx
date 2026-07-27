"use client";

import * as React from "react";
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

interface MemberOption {
  user_id: string;
  display_name: string | null;
}

export function ExpenseForm({
  categories,
  members,
  defaultValues,
  onSubmit,
  submitLabel = "Guardar gasto",
}: {
  categories: CategoryOption[];
  members: MemberOption[];
  defaultValues: Partial<ExpenseFormValues>;
  onSubmit: (values: ExpenseFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema) as never,
    defaultValues: {
      currency: "ARS",
      status: "pendiente",
      is_fixed: false,
      is_split: false,
      split_percentage: 50,
      expense_date: new Date().toISOString().slice(0, 10),
      ...defaultValues,
    },
  });

  const responsibleId = watch("responsible_user_id");
  const isSplit = watch("is_split");
  const splitPct = watch("split_percentage") ?? 50;
  const otherMember = members.find((m) => m.user_id !== responsibleId);
  const responsibleName =
    members.find((m) => m.user_id === responsibleId)?.display_name ?? "responsable";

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

      {members.length > 0 && (
        <div className="space-y-1.5">
          <Label>Responsable</Label>
          <Select
            defaultValue={defaultValues.responsible_user_id || undefined}
            onValueChange={(v) => setValue("responsible_user_id", v)}
          >
            <SelectTrigger>
              <SelectValue placeholder="¿Quién lo paga?" />
            </SelectTrigger>
            <SelectContent>
              {members.map((m) => (
                <SelectItem key={m.user_id} value={m.user_id}>
                  {m.display_name ?? "Miembro"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {members.length >= 2 && (
        <div className="rounded-md border border-input px-3 py-2 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="is_split">Dividir entre los dos</Label>
              <p className="text-xs text-muted-foreground">
                Reparte automáticamente este gasto por porcentaje.
              </p>
            </div>
            <Switch
              id="is_split"
              defaultChecked={defaultValues.is_split ?? false}
              onCheckedChange={(checked) => setValue("is_split", checked)}
            />
          </div>
          {isSplit && (
            <div className="space-y-1.5">
              <Label htmlFor="split_percentage">
                % para {responsibleName}
              </Label>
              <Input
                id="split_percentage"
                type="number"
                min={0}
                max={100}
                {...register("split_percentage")}
              />
              <p className="text-xs text-muted-foreground">
                {otherMember?.display_name ?? "El otro miembro"} paga el resto ({100 - splitPct}%).
              </p>
            </div>
          )}
        </div>
      )}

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
