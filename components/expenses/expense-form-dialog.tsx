"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { createExpense } from "@/lib/actions/expenses";
import type { ExpenseFormValues } from "@/lib/validations/expense";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface CategoryOption {
  id: string;
  name: string;
}

interface MemberOption {
  user_id: string;
  display_name: string | null;
}

export function ExpenseFormDialog({
  categories,
  members,
}: {
  categories: CategoryOption[];
  members: MemberOption[];
}) {
  const [open, setOpen] = React.useState(false);

  async function handleSubmit(values: ExpenseFormValues) {
    const result = await createExpense(values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Gasto agregado");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus /> Nuevo gasto
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuevo gasto</DialogTitle>
        </DialogHeader>
        <ExpenseForm categories={categories} members={members} defaultValues={{}} onSubmit={handleSubmit} />
      </DialogContent>
    </Dialog>
  );
}
