"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { createService } from "@/lib/actions/services";
import type { ServiceFormValues } from "@/lib/validations/service";
import { ServiceForm } from "@/components/services/service-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function ServiceFormDialog({ categories }: { categories: { id: string; name: string }[] }) {
  const [open, setOpen] = React.useState(false);

  async function handleSubmit(values: ServiceFormValues) {
    const result = await createService(values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Servicio agregado");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus /> Nuevo servicio
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuevo servicio</DialogTitle>
        </DialogHeader>
        <ServiceForm categories={categories} defaultValues={{}} onSubmit={handleSubmit} />
      </DialogContent>
    </Dialog>
  );
}
