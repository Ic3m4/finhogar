"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { goalSchema, contributionSchema, type GoalFormValues, type ContributionFormValues } from "@/lib/validations/savings";
import { createSavingsGoal, addContribution, updateSavingsGoal } from "@/lib/actions/savings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

export function GoalFormDialog() {
  const [open, setOpen] = React.useState(false);
  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } =
    useForm<GoalFormValues>({ resolver: zodResolver(goalSchema) as never, defaultValues: { currency: "ARS" } });

  async function onSubmit(values: GoalFormValues) {
    const result = await createSavingsGoal(values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Objetivo creado");
    reset();
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm"><Plus /> Nuevo objetivo</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Nuevo objetivo de ahorro</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Nombre</Label>
            <Input id="name" placeholder="Vacaciones, fondo de emergencia..." {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="target_amount">Meta</Label>
              <Input id="target_amount" type="number" step="0.01" {...register("target_amount")} />
              {errors.target_amount && <p className="text-xs text-destructive">{errors.target_amount.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Moneda</Label>
              <Select defaultValue="ARS" onValueChange={(v) => setValue("currency", v as "ARS" | "USD")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ARS">ARS</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="target_date">Fecha objetivo</Label>
            <Input id="target_date" type="date" {...register("target_date")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bank_account">Cuenta bancaria</Label>
            <Input id="bank_account" placeholder="Ej: Caja de ahorro Galicia, Mercado Pago..." {...register("bank_account")} />
            <p className="text-xs text-muted-foreground">Dónde está guardado este ahorro (opcional).</p>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Guardando..." : "Crear objetivo"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export interface EditableGoal {
  id: string;
  name: string;
  target_amount: number;
  target_date: string | null;
  currency: string;
  bank_account: string | null;
}

export function EditGoalDialog({
  goal,
  open,
  onOpenChange,
}: {
  goal: EditableGoal;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } =
    useForm<GoalFormValues>({
      resolver: zodResolver(goalSchema) as never,
      defaultValues: {
        name: goal.name,
        target_amount: goal.target_amount,
        target_date: goal.target_date ?? "",
        currency: goal.currency as "ARS" | "USD",
        bank_account: goal.bank_account ?? "",
      },
    });

  async function onSubmit(values: GoalFormValues) {
    const result = await updateSavingsGoal(goal.id, values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Objetivo actualizado");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Editar objetivo</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="edit-name">Nombre</Label>
            <Input id="edit-name" {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="edit-target_amount">Meta</Label>
              <Input id="edit-target_amount" type="number" step="0.01" {...register("target_amount")} />
              {errors.target_amount && <p className="text-xs text-destructive">{errors.target_amount.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Moneda</Label>
              <Select
                defaultValue={goal.currency}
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
            <Label htmlFor="edit-target_date">Fecha objetivo</Label>
            <Input id="edit-target_date" type="date" {...register("target_date")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-bank_account">Cuenta bancaria</Label>
            <Input id="edit-bank_account" placeholder="Ej: Caja de ahorro Galicia, Mercado Pago..." {...register("bank_account")} />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Guardando..." : "Guardar cambios"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ContributionFormDialog({ goals }: { goals: { id: string; name: string }[] }) {
  const [open, setOpen] = React.useState(false);
  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } =
    useForm<ContributionFormValues>({
      resolver: zodResolver(contributionSchema) as never,
      defaultValues: { contribution_date: new Date().toISOString().slice(0, 10) },
    });

  async function onSubmit(values: ContributionFormValues) {
    const result = await addContribution(values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Aporte registrado");
    reset();
    setOpen(false);
  }

  if (goals.length === 0) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm"><Plus /> Registrar aporte</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Registrar aporte</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Objetivo</Label>
            <Select onValueChange={(v) => setValue("goal_id", v)}>
              <SelectTrigger><SelectValue placeholder="Elegí un objetivo" /></SelectTrigger>
              <SelectContent>
                {goals.map((g) => (
                  <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.goal_id && <p className="text-xs text-destructive">{errors.goal_id.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="amount">Monto</Label>
            <Input id="amount" type="number" step="0.01" {...register("amount")} />
            {errors.amount && <p className="text-xs text-destructive">{errors.amount.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="contribution_date">Fecha</Label>
            <Input id="contribution_date" type="date" {...register("contribution_date")} />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Guardando..." : "Guardar aporte"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
