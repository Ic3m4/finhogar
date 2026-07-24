import Link from "next/link";
import { Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { GoogleSignInButton } from "@/components/auth/google-signin-button";
import { signInWithPassword } from "@/lib/actions/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; registered?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
          <Home className="h-4.5 w-4.5 text-primary-foreground" />
        </div>
        <h1 className="text-lg font-medium">Ingresá a FinHogar</h1>
        <p className="text-sm text-muted-foreground">
          La economía de tu hogar, sincronizada entre los dos.
        </p>
      </div>

      <Card>
        <CardContent className="pt-5 space-y-4">
          <GoogleSignInButton />
          <div className="flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-xs text-muted-foreground">o con tu email</span>
            <Separator className="flex-1" />
          </div>
          <form action={signInWithPassword} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="nombre@ejemplo.com"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Contraseña</Label>
              <Input id="password" name="password" type="password" required />
            </div>

            {params.error && (
              <p className="text-sm text-destructive">{params.error}</p>
            )}

            <Button type="submit" className="w-full">
              Ingresar
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-center text-sm text-muted-foreground">
        ¿No tenés cuenta todavía?{" "}
        <Link href="/onboarding" className="text-primary hover:underline">
          Creá tu hogar
        </Link>
      </p>
    </div>
  );
}
