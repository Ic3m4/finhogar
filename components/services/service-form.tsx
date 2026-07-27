"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { serviceSchema, type ServiceFormValues } from "@/lib/validations/service";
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

export function ServiceForm({
  categories,
  defaultValues,
  onSubmit,
  submitLabel = "Guardar servicio",
}: {
  categories: CategoryOption[];
  defaultValues: Partial<ServiceFormValues>;
  onSubmit: (values: ServiceFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema) as never,
    defaultValues: { billing_cycle: "mensual", active: true, ...defaultValues },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="name">Nombre</Label>
        <Input id="name" placeholder="Aysa, Metrogas, Netflix..." {...register("name")} />
        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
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
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="provider">Proveedor</Label>
        <Input id="provider" placeholder="Opcional" {...register("provider")} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="default_amount">Monto mensual habitual</Label>
          <Input id="default_amount" type="number" step="0.01" placeholder="Opcional" {...register("default_amount")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="due_day">Día de vencimiento</Label>
          <Input id="due_day" type="number" min={1} max={31} {...register("due_day")} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="billing_cycle">Ciclo de facturación</Label>
        <Input id="billing_cycle" placeholder="mensual" {...register("billing_cycle")} />
      </div>

      <div className="flex items-center justify-between rounded-md border border-input px-3 py-2">
        <Label htmlFor="active">Servicio activo</Label>
        <Switch
          id="active"
          defaultChecked={defaultValues.active ?? true}
          onCheckedChange={(checked) => setValue("active", checked)}
        />
      </div>

      <DialogFooter>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando..." : submitLabel}
        </Button>
      </DialogFooter>
    </form>
  );
}
