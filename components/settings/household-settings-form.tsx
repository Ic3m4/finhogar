"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { householdSchema, type HouseholdFormValues } from "@/lib/validations/settings";
import { updateHousehold } from "@/lib/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

export function HouseholdSettingsForm({
  defaultValues,
}: {
  defaultValues: HouseholdFormValues;
}) {
  const { register, handleSubmit, setValue, formState: { isSubmitting } } =
    useForm<HouseholdFormValues>({ resolver: zodResolver(householdSchema) as never, defaultValues });

  async function onSubmit(values: HouseholdFormValues) {
    const result = await updateHousehold(values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Datos del hogar actualizados");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-sm">
      <div className="space-y-1.5">
        <Label htmlFor="name">Nombre del hogar</Label>
        <Input id="name" {...register("name")} />
      </div>
      <div className="space-y-1.5">
        <Label>Moneda por defecto</Label>
        <Select
          defaultValue={defaultValues.currency_default}
          onValueChange={(v) => setValue("currency_default", v as "ARS" | "USD")}
        >
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ARS">ARS</SelectItem>
            <SelectItem value="USD">USD</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" size="sm" disabled={isSubmitting}>
        {isSubmitting ? "Guardando..." : "Guardar cambios"}
      </Button>
    </form>
  );
}
