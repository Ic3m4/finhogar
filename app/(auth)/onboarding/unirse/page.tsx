import { redirect } from "next/navigation";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { joinHousehold } from "@/lib/actions/settings";

export default async function OnboardingUnirsePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; code?: string }>;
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
          <Users className="h-4.5 w-4.5 text-primary-foreground" />
        </div>
        <h1 className="text-lg font-medium">Unite a un hogar</h1>
        <p className="text-sm text-muted-foreground">
          Ingresá el código que te compartió tu pareja para ver y cargar los gastos juntos.
        </p>
      </div>

      <Card>
        <CardContent className="pt-5">
          <form action={joinHousehold} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="code">Código de invitación</Label>
              <Input
                id="code"
                name="code"
                placeholder="Ej: A1B2C3"
                defaultValue={params.code}
                className="uppercase tracking-widest text-center font-medium"
                required
              />
            </div>

            {params.error && (
              <p className="text-sm text-destructive">{params.error}</p>
            )}

            <Button type="submit" className="w-full">
              Unirme al hogar
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-center text-sm text-muted-foreground">
        ¿Todavía no tenés un hogar creado?{" "}
        <a href="/onboarding/hogar" className="text-primary hover:underline">
          Creá el tuyo
        </a>
      </p>
    </div>
  );
}
