"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentHousehold } from "@/lib/data/household";
import { serviceSchema } from "@/lib/validations/service";

export async function createService(values: unknown) {
  const parsed = serviceSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const { householdId } = await getCurrentHousehold();
  if (!householdId) return { error: "No se encontró tu hogar" };

  const supabase = await createClient();
  const { error } = await supabase.from("services").insert({
    household_id: householdId,
    name: parsed.data.name,
    category_id: parsed.data.category_id || null,
    provider: parsed.data.provider || null,
    billing_cycle: parsed.data.billing_cycle,
    due_day: parsed.data.due_day || null,
    active: parsed.data.active,
  });

  if (error) return { error: error.message };
  revalidatePath("/servicios");
  revalidatePath("/calendario");
  return { success: true };
}

export async function updateService(serviceId: string, values: unknown) {
  const parsed = serviceSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  const { error } = await supabase
    .from("services")
    .update({
      name: parsed.data.name,
      category_id: parsed.data.category_id || null,
      provider: parsed.data.provider || null,
      billing_cycle: parsed.data.billing_cycle,
      due_day: parsed.data.due_day || null,
      active: parsed.data.active,
    })
    .eq("id", serviceId);

  if (error) return { error: error.message };
  revalidatePath("/servicios");
  revalidatePath("/calendario");
  return { success: true };
}

export async function deleteService(serviceId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("services").delete().eq("id", serviceId);

  if (error) return { error: error.message };
  revalidatePath("/servicios");
  return { success: true };
}
