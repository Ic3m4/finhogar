"use client";

import * as React from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ServiceForm } from "@/components/services/service-form";
import { GenerateServiceExpensesDialog } from "@/components/services/generate-service-expenses-dialog";
import { updateService } from "@/lib/actions/services";
import type { ServiceFormValues } from "@/lib/validations/service";

export interface ServiceRow {
  id: string;
  name: string;
  provider: string | null;
  due_day: number | null;
  active: boolean;
  category_id: string | null;
  category_name: string | null;
  default_amount: number | null;
}

export function ServiceListItem({
  service,
  categories,
}: {
  service: ServiceRow;
  categories: { id: string; name: string }[];
}) {
  const [open, setOpen] = React.useState(false);

  async function handleSubmit(values: ServiceFormValues) {
    const result = await updateService(service.id, values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Servicio actualizado");
    setOpen(false);
  }

  return (
    <div className="flex items-center justify-between px-4 py-3">
      <div>
        <p className="text-sm font-medium">{service.name}</p>
        <p className="text-xs text-muted-foreground">
          {service.category_name ?? "Sin categoría"}
          {service.due_day ? ` · vence el día ${service.due_day}` : ""}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant={service.active ? "success" : "outline"}>
          {service.active ? "Activo" : "Inactivo"}
        </Badge>
        <GenerateServiceExpensesDialog
          serviceId={service.id}
          serviceName={service.name}
          defaultAmount={service.default_amount}
        />
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setOpen(true)}>
          <Pencil className="h-3.5 w-3.5" />
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar servicio</DialogTitle>
          </DialogHeader>
          <ServiceForm
            categories={categories}
            defaultValues={{
              name: service.name,
              category_id: service.category_id ?? "",
              provider: service.provider ?? "",
              due_day: service.due_day ?? undefined,
              default_amount: service.default_amount ?? undefined,
              active: service.active,
            }}
            onSubmit={handleSubmit}
            submitLabel="Guardar cambios"
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
