"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentHousehold } from "@/lib/data/household";
import { categorySchema, householdSchema } from "@/lib/validations/settings";

export async function createHousehold(formData: FormData) {
  const parsed = householdSchema.safeParse({
    name: formData.get("name"),
    currency_default: formData.get("currency_default") || "ARS",
  });
  if (!parsed.success) {
    redirect(
      `/onboarding/hogar?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Datos inválidos")}`,
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Generamos el id acá para no depender de un select() posterior al insert:
  // ese select() dispara la política de lectura ("solo el hogar al que pertenezco"),
  // que todavía no se cumple porque el usuario recién se suma como miembro después.
  const householdId = crypto.randomUUID();

  const { error } = await supabase.from("households").insert({
    id: householdId,
    name: parsed.data.name,
    currency_default: parsed.data.currency_default,
  });

  if (error) {
    redirect(`/onboarding/hogar?error=${encodeURIComponent(error.message)}`);
  }

  const displayName =
    (user.user_metadata?.full_name as string | undefined) ?? user.email?.split("@")[0] ?? "Admin";

  const { error: memberError } = await supabase.from("household_members").insert({
    household_id: householdId,
    user_id: user.id,
    role: "administrador",
    display_name: displayName,
  });

  if (memberError) {
    redirect(`/onboarding/hogar?error=${encodeURIComponent(memberError.message)}`);
  }

  redirect("/dashboard");
}

export async function joinHousehold(formData: FormData) {
  const code = String(formData.get("code") ?? "").trim();
  if (!code) {
    redirect(`/onboarding/unirse?error=${encodeURIComponent("Ingresá el código de invitación")}`);
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const displayName =
    (user.user_metadata?.full_name as string | undefined) ?? user.email?.split("@")[0] ?? "Pareja";

  const { error } = await supabase.rpc("join_household_by_invite_code", {
    p_code: code,
    p_display_name: displayName,
  });

  if (error) {
    redirect(`/onboarding/unirse?error=${encodeURIComponent(error.message)}`);
  }

  redirect("/dashboard");
}

export async function updateHousehold(values: unknown) {
  const parsed = householdSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const { householdId } = await getCurrentHousehold();
  if (!householdId) return { error: "No se encontró tu hogar" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("households")
    .update({ name: parsed.data.name, currency_default: parsed.data.currency_default })
    .eq("id", householdId);

  if (error) return { error: error.message };
  revalidatePath("/configuracion");
  return { success: true };
}

export async function createCategory(values: unknown) {
  const parsed = categorySchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const { householdId } = await getCurrentHousehold();
  if (!householdId) return { error: "No se encontró tu hogar" };

  const supabase = await createClient();
  const { error } = await supabase.from("categories").insert({
    household_id: householdId,
    name: parsed.data.name,
    type: parsed.data.type,
    default_split_user_id: parsed.data.default_split_user_id || null,
    default_split_percentage: parsed.data.default_split_percentage,
  });

  if (error) return { error: error.message };
  revalidatePath("/configuracion");
  return { success: true };
}
