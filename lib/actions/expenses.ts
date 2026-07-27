"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentHousehold } from "@/lib/data/household";
import { expenseSchema } from "@/lib/validations/expense";

export async function createExpense(values: unknown) {
  const parsed = expenseSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const { householdId, user } = await getCurrentHousehold();
  if (!householdId || !user) return { error: "No se encontró tu hogar" };

  const supabase = await createClient();
  const data = parsed.data;

  const { error } = await supabase.from("expenses").insert({
    household_id: householdId,
    concept: data.concept,
    amount: data.amount,
    currency: data.currency,
    category_id: data.category_id || null,
    expense_date: data.expense_date,
    due_date: data.due_date || null,
    status: data.status,
    payment_method: data.payment_method || null,
    responsible_user_id: data.responsible_user_id || user.id,
    notes: data.notes || null,
    is_fixed: data.is_fixed,
  });

  if (error) return { error: error.message };

  revalidatePath("/gastos");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateExpense(expenseId: string, values: unknown) {
  const parsed = expenseSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const supabase = await createClient();
  const data = parsed.data;

  const { error } = await supabase
    .from("expenses")
    .update({
      concept: data.concept,
      amount: data.amount,
      currency: data.currency,
      category_id: data.category_id || null,
      expense_date: data.expense_date,
      due_date: data.due_date || null,
      status: data.status,
      payment_method: data.payment_method || null,
      responsible_user_id: data.responsible_user_id || null,
      notes: data.notes || null,
      is_fixed: data.is_fixed,
    })
    .eq("id", expenseId);

  if (error) return { error: error.message };

  revalidatePath("/gastos");
  revalidatePath("/dashboard");
  revalidatePath("/reportes");
  return { success: true };
}

export async function markExpenseAsPaid(expenseId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("expenses")
    .update({ status: "pagado" })
    .eq("id", expenseId);

  if (error) return { error: error.message };

  revalidatePath("/gastos");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteExpense(expenseId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("expenses").delete().eq("id", expenseId);

  if (error) return { error: error.message };

  revalidatePath("/gastos");
  revalidatePath("/dashboard");
  return { success: true };
}
