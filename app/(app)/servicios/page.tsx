import { Zap } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";

export default async function ServiciosPage() {
  const { householdId } = await getCurrentHousehold();
  if (!householdId) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("services")
    .select("id, name, provider, due_day, active, categories(name)")
    .eq("household_id", householdId)
    .order("name");

  type ServiceRow = {
    id: string;
    name: string;
    provider: string | null;
    due_day: number | null;
    active: boolean;
    categories: { name: string } | null;
  };
  const services = (data ?? []) as unknown as ServiceRow[];

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div>
        <h1 className="text-lg font-medium">Servicios</h1>
        <p className="text-sm text-muted-foreground">
          Aysa, Metrogas, Edesur, Movistar, Netflix y el resto de los servicios fijos del hogar.
        </p>
      </div>

      <Card className="overflow-hidden">
        {(services ?? []).length === 0 ? (
          <EmptyState
            icon={Zap}
            title="Todavía no cargaste servicios"
            description="Los servicios fijos del hogar (luz, gas, internet) se administran acá con su día de vencimiento."
          />
        ) : (
          <div className="divide-y divide-border">
            {(services ?? []).map((s) => (
              <div key={s.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-sm font-medium">{s.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(s as { categories?: { name?: string } }).categories?.name ?? "Sin categoría"}
                    {s.due_day ? ` · vence el día ${s.due_day}` : ""}
                  </p>
                </div>
                <Badge variant={s.active ? "success" : "outline"}>
                  {s.active ? "Activo" : "Inactivo"}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
