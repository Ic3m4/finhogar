"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentHousehold } from "@/lib/data/household";
import { incomeSchema } from "@/lib/validations/income";

export async function createIncome(values: unknown) {
  const parsed = incomeSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const { householdId, user } = await getCurrentHousehold();
  if (!householdId || !user) return { error: "No se encontró tu hogar" };

  const supabase = await createClient();
  const { error } = await supabase.from("incomes").insert({
    household_id: householdId,
    user_id: parsed.data.user_id || user.id,
    source: parsed.data.source,
    amount: parsed.data.amount,
    currency: parsed.data.currency,
    income_date: parsed.data.income_date,
    notes: parsed.data.notes || null,
  });

  if (error) return { error: error.message };
  revalidatePath("/ingresos");
  revalidatePath("/dashboard");
  revalidatePath("/reportes");
  return { success: true };
}

export async function updateIncome(incomeId: string, values: unknown) {
  const parsed = incomeSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  const { error } = await supabase
    .from("incomes")
    .update({
      user_id: parsed.data.user_id || null,
      source: parsed.data.source,
      amount: parsed.data.amount,
      currency: parsed.data.currency,
      income_date: parsed.data.income_date,
      notes: parsed.data.notes || null,
    })
    .eq("id", incomeId);

  if (error) return { error: error.message };
  revalidatePath("/ingresos");
  revalidatePath("/dashboard");
  revalidatePath("/reportes");
  return { success: true };
}

export async function deleteIncome(incomeId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("incomes").delete().eq("id", incomeId);

  if (error) return { error: error.message };
  revalidatePath("/ingresos");
  revalidatePath("/dashboard");
  return { success: true };
}
