"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentHousehold } from "@/lib/data/household";
import { goalSchema, contributionSchema } from "@/lib/validations/savings";

export async function createSavingsGoal(values: unknown) {
  const parsed = goalSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const { householdId } = await getCurrentHousehold();
  if (!householdId) return { error: "No se encontró tu hogar" };

  const supabase = await createClient();
  const { error } = await supabase.from("savings_goals").insert({
    household_id: householdId,
    name: parsed.data.name,
    target_amount: parsed.data.target_amount,
    target_date: parsed.data.target_date || null,
    currency: parsed.data.currency,
    bank_account: parsed.data.bank_account || null,
  });

  if (error) return { error: error.message };
  revalidatePath("/objetivos");
  revalidatePath("/ahorros");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateSavingsGoal(goalId: string, values: unknown) {
  const parsed = goalSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  const { error } = await supabase
    .from("savings_goals")
    .update({
      name: parsed.data.name,
      target_amount: parsed.data.target_amount,
      target_date: parsed.data.target_date || null,
      currency: parsed.data.currency,
      bank_account: parsed.data.bank_account || null,
    })
    .eq("id", goalId);

  if (error) return { error: error.message };
  revalidatePath("/objetivos");
  revalidatePath("/ahorros");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function addContribution(values: unknown) {
  const parsed = contributionSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const { user } = await getCurrentHousehold();
  const supabase = await createClient();
  const { error } = await supabase.from("savings_contributions").insert({
    goal_id: parsed.data.goal_id,
    user_id: user?.id ?? null,
    amount: parsed.data.amount,
    contribution_date: parsed.data.contribution_date,
  });

  if (error) return { error: error.message };
  revalidatePath("/objetivos");
  revalidatePath("/ahorros");
  revalidatePath("/dashboard");
  return { success: true };
}
