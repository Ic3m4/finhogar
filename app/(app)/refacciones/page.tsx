import { Hammer } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { ProjectFormDialog, ProjectStatusSelect } from "@/components/projects/project-form-dialog";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function RefaccionesPage() {
  const { householdId } = await getCurrentHousehold();
  if (!householdId) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("home_projects")
    .select("id, name, budget, actual_cost, provider, status, due_date")
    .eq("household_id", householdId)
    .order("due_date", { ascending: true, nullsFirst: false });

  type ProjectRow = {
    id: string;
    name: string;
    budget: number | null;
    actual_cost: number | null;
    provider: string | null;
    status: string;
    due_date: string | null;
  };
  const projects = (data ?? []) as ProjectRow[];

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium">Refacciones de la casa</h1>
          <p className="text-sm text-muted-foreground">
            Presupuesto vs. costo real de cada proyecto.
          </p>
        </div>
        <ProjectFormDialog />
      </div>

      {projects.length === 0 ? (
        <Card><EmptyState icon={Hammer} title="Todavía no cargaste refacciones" description="Agregá el pintado de rejas, plomería o cualquier otro proyecto del hogar." /></Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {projects.map((p) => (
            <Card key={p.id} className="p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium truncate">{p.name}</p>
                <ProjectStatusSelect projectId={p.id} status={p.status} />
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Presupuesto</p>
                  <p>{p.budget != null ? formatCurrency(p.budget) : "-"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Costo real</p>
                  <p>{p.actual_cost != null ? formatCurrency(p.actual_cost) : "-"}</p>
                </div>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground pt-1">
                <span>{p.provider ?? "Sin proveedor"}</span>
                <span>{p.due_date ? formatDate(p.due_date) : "Sin fecha"}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
