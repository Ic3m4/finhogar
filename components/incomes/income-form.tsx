"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { incomeSchema, type IncomeFormValues } from "@/lib/validations/income";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DialogFooter } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface MemberOption {
  user_id: string;
  display_name: string | null;
}

export function IncomeForm({
  members,
  defaultValues,
  onSubmit,
  submitLabel = "Guardar ingreso",
}: {
  members: MemberOption[];
  defaultValues: Partial<IncomeFormValues>;
  onSubmit: (values: IncomeFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<IncomeFormValues>({
    resolver: zodResolver(incomeSchema) as never,
    defaultValues: {
      currency: "ARS",
      income_date: new Date().toISOString().slice(0, 10),
      ...defaultValues,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="source">Fuente</Label>
        <Input id="source" placeholder="Sueldo, Freelance, Alquiler..." {...register("source")} />
        {errors.source && <p className="text-xs text-destructive">{errors.source.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="amount">Monto</Label>
          <Input id="amount" type="number" step="0.01" {...register("amount")} />
          {errors.amount && <p className="text-xs text-destructive">{errors.amount.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>Moneda</Label>
          <Select
            defaultValue={defaultValues.currency ?? "ARS"}
            onValueChange={(v) => setValue("currency", v as "ARS" | "USD")}
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ARS">ARS</SelectItem>
              <SelectItem value="USD">USD</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>¿De quién es el ingreso?</Label>
        <Select
          defaultValue={defaultValues.user_id || undefined}
          onValueChange={(v) => setValue("user_id", v)}
        >
          <SelectTrigger><SelectValue placeholder="Elegí quién lo recibió" /></SelectTrigger>
          <SelectContent>
            {members.map((m) => (
              <SelectItem key={m.user_id} value={m.user_id}>
                {m.display_name ?? "Miembro"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="income_date">Fecha</Label>
        <Input id="income_date" type="date" {...register("income_date")} />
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
