import { Zap } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { ServiceFormDialog } from "@/components/services/service-form-dialog";
import { ServiceListItem } from "@/components/services/service-list-item";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";

export default async function ServiciosPage() {
  const { householdId } = await getCurrentHousehold();
  if (!householdId) return null;

  const supabase = await createClient();
  const [{ data }, { data: categories }] = await Promise.all([
    supabase
      .from("services")
      .select("id, name, provider, due_day, active, category_id, default_amount, categories(name)")
      .eq("household_id", householdId)
      .order("name"),
    supabase
      .from("categories")
      .select("id, name")
      .eq("household_id", householdId)
      .order("name"),
  ]);

  type ServiceRaw = {
    id: string;
    name: string;
    provider: string | null;
    due_day: number | null;
    active: boolean;
    category_id: string | null;
    default_amount: number | null;
    categories: { name: string } | null;
  };
  const services = ((data ?? []) as unknown as ServiceRaw[]).map((s) => ({
    id: s.id,
    name: s.name,
    provider: s.provider,
    due_day: s.due_day,
    active: s.active,
    category_id: s.category_id,
    default_amount: s.default_amount,
    category_name: s.categories?.name ?? null,
  }));

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium">Servicios</h1>
          <p className="text-sm text-muted-foreground">
            Aysa, Metrogas, Edesur, Movistar, Netflix y el resto de los servicios fijos del hogar.
          </p>
        </div>
        <ServiceFormDialog categories={categories ?? []} />
      </div>

      <Card className="overflow-hidden">
        {services.length === 0 ? (
          <EmptyState
            icon={Zap}
            title="Todavía no cargaste servicios"
            description="Los servicios fijos del hogar (luz, gas, internet) se administran acá con su día de vencimiento."
          />
        ) : (
          <div className="divide-y divide-border">
            {services.map((s) => (
              <ServiceListItem key={s.id} service={s} categories={categories ?? []} />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
