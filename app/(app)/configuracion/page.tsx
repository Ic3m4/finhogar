import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { HouseholdSettingsForm } from "@/components/settings/household-settings-form";
import { CategoryFormDialog } from "@/components/settings/category-form-dialog";
import { CopyInviteCode } from "@/components/settings/copy-invite-code";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";

export default async function ConfiguracionPage() {
  const { household, householdId, members } = await getCurrentHousehold();
  if (!householdId || !household) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("id, name, type, default_split_user_id, default_split_percentage")
    .eq("household_id", householdId)
    .order("name");

  type CategoryRow = {
    id: string;
    name: string;
    type: string;
    default_split_user_id: string | null;
    default_split_percentage: number;
  };
  const categories = (data ?? []) as CategoryRow[];

  const memberName = (userId: string | null) =>
    members.find((m) => m.user_id === userId)?.display_name ?? "Un miembro";

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-lg font-medium">Configuración</h1>
        <p className="text-sm text-muted-foreground">
          Datos del hogar, categorías y reglas de reparto de gastos.
        </p>
      </div>

      <Card>
        <CardHeader><CardTitle>Hogar</CardTitle></CardHeader>
        <CardContent>
          <HouseholdSettingsForm
            defaultValues={{
              name: household.name,
              currency_default: household.currency_default as "ARS" | "USD",
            }}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Compartir hogar</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Compartí este código con tu pareja para que se sume y vea los mismos gastos que vos.
          </p>
          {household.invite_code ? (
            <CopyInviteCode code={household.invite_code} />
          ) : (
            <p className="text-sm text-muted-foreground">
              Este hogar todavía no tiene código (se genera solo — recargá la página).
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Miembros del hogar</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {members.map((m) => (
            <div key={m.user_id} className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback>{(m.display_name ?? "M").slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm">{m.display_name ?? "Miembro"}</p>
                <p className="text-xs text-muted-foreground capitalize">{m.role}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>Categorías y reparto</CardTitle>
          <CategoryFormDialog members={members} />
        </CardHeader>
        <CardContent>
          {(categories ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Todavía no hay categorías. Creá la primera para empezar a clasificar gastos.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {(categories ?? []).map((c) => (
                <div key={c.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="text-sm">{c.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{c.type}</p>
                  </div>
                  <Badge variant={c.default_split_user_id ? "outline" : "default"}>
                    {c.default_split_user_id
                      ? `${memberName(c.default_split_user_id)} 100%`
                      : `Se divide ${c.default_split_percentage}/${100 - c.default_split_percentage}`}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Separator />
      <p className="text-xs text-muted-foreground">
        El modo claro/oscuro se cambia desde el ícono de sol/luna en la barra superior.
      </p>
    </div>
  );
}
