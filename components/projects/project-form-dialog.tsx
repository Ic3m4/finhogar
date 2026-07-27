"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { projectSchema, type ProjectFormValues } from "@/lib/validations/project";
import { createHomeProject, updateProjectStatus } from "@/lib/actions/projects";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

export function ProjectFormDialog() {
  const [open, setOpen] = React.useState(false);
  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } =
    useForm<ProjectFormValues>({ resolver: zodResolver(projectSchema) as never, defaultValues: { status: "planificado" } });

  async function onSubmit(values: ProjectFormValues) {
    const result = await createHomeProject(values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Refacción agregada");
    reset();
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm"><Plus /> Nueva refacción</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Nueva refacción</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Nombre</Label>
            <Input id="name" placeholder="Pintado de rejas, plomería..." {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="budget">Presupuesto</Label>
              <Input id="budget" type="number" step="0.01" {...register("budget")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="actual_cost">Costo real</Label>
              <Input id="actual_cost" type="number" step="0.01" {...register("actual_cost")} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="provider">Proveedor</Label>
            <Input id="provider" {...register("provider")} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Estado</Label>
              <Select defaultValue="planificado" onValueChange={(v) => setValue("status", v as ProjectFormValues["status"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="planificado">Planificado</SelectItem>
                  <SelectItem value="en_progreso">En progreso</SelectItem>
                  <SelectItem value="finalizado">Finalizado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="due_date">Fecha estimada</Label>
              <Input id="due_date" type="date" {...register("due_date")} />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Guardando..." : "Guardar refacción"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const STATUS_LABEL: Record<string, string> = {
  planificado: "Planificado",
  en_progreso: "En progreso",
  finalizado: "Finalizado",
};

export function ProjectStatusSelect({ projectId, status }: { projectId: string; status: string }) {
  return (
    <Select
      defaultValue={status}
      onValueChange={async (v) => {
        const res = await updateProjectStatus(projectId, v as "planificado" | "en_progreso" | "finalizado");
        if (res?.error) toast.error(res.error);
      }}
    >
      <SelectTrigger className="h-7 w-36 text-xs">
        <SelectValue>{STATUS_LABEL[status]}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="planificado">Planificado</SelectItem>
        <SelectItem value="en_progreso">En progreso</SelectItem>
        <SelectItem value="finalizado">Finalizado</SelectItem>
      </SelectContent>
    </Select>
  );
}
