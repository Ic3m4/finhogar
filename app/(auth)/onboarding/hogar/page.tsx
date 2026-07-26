import { redirect } from "next/navigation";
import { Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { createHousehold } from "@/lib/actions/settings";

export default async function OnboardingHogarPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
          <Home className="h-4.5 w-4.5 text-primary-foreground" />
        </div>
        <h1 className="text-lg font-medium">Creá tu hogar</h1>
        <p className="text-sm text-muted-foreground">
          Después vas a poder invitar a tu pareja para que se sume.
        </p>
      </div>

      <Card>
        <CardContent className="pt-5">
          <form action={createHousehold} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Nombre del hogar</Label>
              <Input id="name" name="name" placeholder="Casa, Depto centro..." required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="currency_default">Moneda por defecto</Label>
              <select
                id="currency_default"
                name="currency_default"
                defaultValue="ARS"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="ARS">ARS</option>
                <option value="USD">USD</option>
              </select>
            </div>

            {params.error && (
              <p className="text-sm text-destructive">{params.error}</p>
            )}

            <Button type="submit" className="w-full">
              Crear hogar
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-center text-sm text-muted-foreground">
        ¿Tu pareja ya creó el hogar?{" "}
        <a href="/onboarding/unirse" className="text-primary hover:underline">
          Unite con un código de invitación
        </a>
      </p>
    </div>
  );
}
