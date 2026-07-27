"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentHousehold } from "@/lib/data/household";
import { cardSchema, installmentSchema } from "@/lib/validations/card";

export async function createCard(values: unknown) {
  const parsed = cardSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const { householdId } = await getCurrentHousehold();
  if (!householdId) return { error: "No se encontró tu hogar" };

  const supabase = await createClient();
  const { error } = await supabase.from("cards").insert({
    household_id: householdId,
    name: parsed.data.name,
    bank: parsed.data.bank || null,
    closing_day: parsed.data.closing_day || null,
    due_day: parsed.data.due_day || null,
  });

  if (error) return { error: error.message };
  revalidatePath("/tarjetas");
  return { success: true };
}

export async function createInstallmentPurchase(values: unknown) {
  const parsed = installmentSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  const { error } = await supabase.from("card_installments").insert({
    card_id: parsed.data.card_id,
    concept: parsed.data.concept,
    total_amount: parsed.data.total_amount,
    installments_total: parsed.data.installments_total,
    installments_paid: 0,
    first_due_date: parsed.data.first_due_date || null,
    category_id: parsed.data.category_id || null,
  });

  if (error) return { error: error.message };
  revalidatePath("/tarjetas");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateCard(cardId: string, values: unknown) {
  const parsed = cardSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  const { error } = await supabase
    .from("cards")
    .update({
      name: parsed.data.name,
      bank: parsed.data.bank || null,
      closing_day: parsed.data.closing_day || null,
      due_day: parsed.data.due_day || null,
    })
    .eq("id", cardId);

  if (error) return { error: error.message };
  revalidatePath("/tarjetas");
  return { success: true };
}

export async function updateInstallmentPurchase(installmentId: string, values: unknown) {
  const parsed = installmentSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  const { error } = await supabase
    .from("card_installments")
    .update({
      concept: parsed.data.concept,
      total_amount: parsed.data.total_amount,
      installments_total: parsed.data.installments_total,
      installments_paid: parsed.data.installments_paid ?? 0,
      first_due_date: parsed.data.first_due_date || null,
      category_id: parsed.data.category_id || null,
    })
    .eq("id", installmentId);

  if (error) return { error: error.message };
  revalidatePath("/tarjetas");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteInstallmentPurchase(installmentId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("card_installments").delete().eq("id", installmentId);

  if (error) return { error: error.message };
  revalidatePath("/tarjetas");
  return { success: true };
}

export async function payNextInstallment(installmentId: string, currentPaid: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("card_installments")
    .update({ installments_paid: currentPaid + 1 })
    .eq("id", installmentId);

  if (error) return { error: error.message };
  revalidatePath("/tarjetas");
  return { success: true };
}

export async function unpayInstallment(installmentId: string, currentPaid: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("card_installments")
    .update({ installments_paid: Math.max(0, currentPaid - 1) })
    .eq("id", installmentId);

  if (error) return { error: error.message };
  revalidatePath("/tarjetas");
  return { success: true };
}
