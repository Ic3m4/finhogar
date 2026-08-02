"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentHousehold } from "@/lib/data/household";
import { serviceSchema, generateExpensesSchema } from "@/lib/validations/service";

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
    default_amount: parsed.data.default_amount ?? null,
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
      default_amount: parsed.data.default_amount ?? null,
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

/**
 * Genera N gastos mensuales fijos a partir de un servicio (ej: Internet a
 * $50.000/mes durante 12 meses), uno por cada mes, ya cargados en la
 * sección de Gastos con is_fixed = true.
 */
export async function generateServiceExpenses(serviceId: string, values: unknown) {
  const parsed = generateExpensesSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const { householdId } = await getCurrentHousehold();
  if (!householdId) return { error: "No se encontró tu hogar" };

  const supabase = await createClient();
  const { data: service, error: serviceError } = await supabase
    .from("services")
    .select("name, category_id, due_day")
    .eq("id", serviceId)
    .single();

  if (serviceError || !service) return { error: "No se encontró el servicio" };

  const today = new Date();
  const rows = Array.from({ length: parsed.data.months }, (_, i) => {
    const date = new Date(today.getFullYear(), today.getMonth() + i, service.due_day || 1);
    const isoDate = date.toISOString().slice(0, 10);
    return {
      household_id: householdId,
      service_id: serviceId,
      category_id: service.category_id,
      concept: service.name,
      amount: parsed.data.amount,
      currency: "ARS",
      expense_date: isoDate,
      due_date: isoDate,
      status: "pendiente" as const,
      is_fixed: true,
    };
  });

  const { error } = await supabase.from("expenses").insert(rows);
  if (error) return { error: error.message };

  await supabase
    .from("services")
    .update({ default_amount: parsed.data.amount })
    .eq("id", serviceId);

  revalidatePath("/gastos");
  revalidatePath("/servicios");
  revalidatePath("/dashboard");
  revalidatePath("/calendario");
  return { success: true, count: rows.length };
}
