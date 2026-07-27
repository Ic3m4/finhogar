"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { categorySchema, type CategoryFormValues } from "@/lib/validations/settings";
import { createCategory } from "@/lib/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

interface MemberOption {
  user_id: string;
  display_name: string | null;
}

export function CategoryFormDialog({ members }: { members: MemberOption[] }) {
  const [open, setOpen] = React.useState(false);
  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } =
    useForm<CategoryFormValues>({
      resolver: zodResolver(categorySchema) as never,
      defaultValues: { type: "expense", default_split_percentage: 50 },
    });

  const splitUser = watch("default_split_user_id");

  async function onSubmit(values: CategoryFormValues) {
    const result = await createCategory(values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Categoría creada");
    reset();
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm"><Plus /> Nueva categoría</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Nueva categoría</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Nombre</Label>
            <Input id="name" placeholder="Casa, Auto, Tarjetas..." {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Tipo</Label>
            <Select defaultValue="expense" onValueChange={(v) => setValue("type", v as CategoryFormValues["type"])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="expense">Gasto</SelectItem>
                <SelectItem value="service">Servicio</SelectItem>
                <SelectItem value="extra">Extra</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>¿Quién paga esta categoría?</Label>
            <Select onValueChange={(v) => setValue("default_split_user_id", v === "compartido" ? "" : v)}>
              <SelectTrigger><SelectValue placeholder="Se divide entre todos" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="compartido">Se divide entre todos</SelectItem>
                {members.map((m) => (
                  <SelectItem key={m.user_id} value={m.user_id}>
                    {m.display_name ?? "Miembro"} paga 100%
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {!splitUser && (
            <div className="space-y-1.5">
              <Label htmlFor="default_split_percentage">
                Porcentaje del primer miembro en el reparto
              </Label>
              <Input
                id="default_split_percentage"
                type="number"
                min={0}
                max={100}
                {...register("default_split_percentage")}
              />
              <p className="text-xs text-muted-foreground">
                Por ejemplo 50 para dividir 50/50.
              </p>
            </div>
          )}

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Guardando..." : "Guardar categoría"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
