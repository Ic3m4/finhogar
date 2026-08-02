"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentHousehold } from "@/lib/data/household";
import { expenseSchema } from "@/lib/validations/expense";

/**
 * Crea/actualiza las filas de expense_splits de un gasto según el modo de
 * reparto elegido en el formulario. Si is_split está activo, divide el
 * monto entre el responsable elegido y el otro miembro del hogar según el
 * porcentaje indicado. Si no, borra cualquier split previo (el gasto queda
 * 100% a cargo del responsable).
 */
async function syncExpenseSplits(
  expenseId: string,
  amount: number,
  responsibleUserId: string | null,
  isSplit: boolean,
  splitPercentage: number,
) {
  const supabase = await createClient();

  await supabase.from("expense_splits").delete().eq("expense_id", expenseId);

  if (!isSplit || !responsibleUserId) return { error: null };

  const { householdId } = await getCurrentHousehold();
  if (!householdId) return { error: null };

  const { data: members } = await supabase
    .from("household_members")
    .select("user_id")
    .eq("household_id", householdId);

  const otherMember = (members ?? []).find((m) => m.user_id !== responsibleUserId);
  if (!otherMember) return { error: null };

  const pctA = splitPercentage;
  const pctB = 100 - splitPercentage;

  const { error } = await supabase.from("expense_splits").insert([
    {
      expense_id: expenseId,
      user_id: responsibleUserId,
      percentage: pctA,
      amount: Math.round(amount * (pctA / 100) * 100) / 100,
      settled: false,
    },
    {
      expense_id: expenseId,
      user_id: otherMember.user_id,
      percentage: pctB,
      amount: Math.round(amount * (pctB / 100) * 100) / 100,
      settled: false,
    },
  ]);

  return { error: error?.message ?? null };
}

export async function createExpense(values: unknown) {
  const parsed = expenseSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const { householdId, user } = await getCurrentHousehold();
  if (!householdId || !user) return { error: "No se encontró tu hogar" };

  const supabase = await createClient();
  const data = parsed.data;
  const responsibleUserId = data.responsible_user_id || user.id;

  const { data: expense, error } = await supabase
    .from("expenses")
    .insert({
      household_id: householdId,
      concept: data.concept,
      amount: data.amount,
      currency: data.currency,
      category_id: data.category_id || null,
      expense_date: data.expense_date,
      due_date: data.due_date || null,
      status: data.status,
      payment_method: data.payment_method || null,
      responsible_user_id: responsibleUserId,
      notes: data.notes || null,
      is_fixed: data.is_fixed,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  await syncExpenseSplits(expense.id, data.amount, responsibleUserId, data.is_split, data.split_percentage);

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
  const responsibleUserId = data.responsible_user_id || null;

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
      responsible_user_id: responsibleUserId,
      notes: data.notes || null,
      is_fixed: data.is_fixed,
    })
    .eq("id", expenseId);

  if (error) return { error: error.message };

  await syncExpenseSplits(expenseId, data.amount, responsibleUserId, data.is_split, data.split_percentage);

  revalidatePath("/gastos");
  revalidatePath("/dashboard");
  revalidatePath("/reportes");
  return { success: true };
}

export async function markExpenseAsPaid(expenseId: string, paidFrom?: "conjunta" | "individual") {
  const supabase = await createClient();
  const { error } = await supabase
    .from("expenses")
    .update({ status: "pagado", paid_from: paidFrom ?? null })
    .eq("id", expenseId);

  if (error) return { error: error.message };

  revalidatePath("/gastos");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function markExpenseAsPending(expenseId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("expenses")
    .update({ status: "pendiente", paid_from: null })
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
