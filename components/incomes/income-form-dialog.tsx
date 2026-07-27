"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { createIncome } from "@/lib/actions/incomes";
import type { IncomeFormValues } from "@/lib/validations/income";
import { IncomeForm } from "@/components/incomes/income-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface MemberOption {
  user_id: string;
  display_name: string | null;
}

export function IncomeFormDialog({ members }: { members: MemberOption[] }) {
  const [open, setOpen] = React.useState(false);

  async function handleSubmit(values: IncomeFormValues) {
    const result = await createIncome(values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Ingreso agregado");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus /> Nuevo ingreso
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuevo ingreso</DialogTitle>
        </DialogHeader>
        <IncomeForm members={members} defaultValues={{}} onSubmit={handleSubmit} />
      </DialogContent>
    </Dialog>
  );
}
