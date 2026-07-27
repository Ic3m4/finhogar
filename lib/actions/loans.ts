"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentHousehold } from "@/lib/data/household";
import { loanSchema } from "@/lib/validations/loan";

export async function createLoan(values: unknown) {
  const parsed = loanSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const { householdId } = await getCurrentHousehold();
  if (!householdId) return { error: "No se encontró tu hogar" };

  const supabase = await createClient();
  const data = parsed.data;

  const { data: loan, error } = await supabase
    .from("loans")
    .insert({
      household_id: householdId,
      name: data.name,
      principal_amount: data.principal_amount,
      currency: data.currency,
      term_months: data.term_months,
      interest_rate: data.interest_rate,
      start_date: data.start_date,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  // Genera el cronograma de amortización en cuotas iguales (simplificado: sin interés compuesto).
  const installmentAmount = Math.round((data.principal_amount / data.term_months) * 100) / 100;
  const start = new Date(data.start_date);

  const rows = Array.from({ length: data.term_months }, (_, i) => {
    const dueDate = new Date(start);
    dueDate.setMonth(dueDate.getMonth() + i + 1);
    return {
      loan_id: loan.id,
      installment_number: i + 1,
      due_date: dueDate.toISOString().slice(0, 10),
      amount: installmentAmount,
      status: "pendiente" as const,
    };
  });

  const { error: paymentsError } = await supabase.from("loan_payments").insert(rows);
  if (paymentsError) return { error: paymentsError.message };

  revalidatePath("/prestamos");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateLoan(loanId: string, values: unknown) {
  const parsed = loanSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  const data = parsed.data;

  const { error } = await supabase
    .from("loans")
    .update({
      name: data.name,
      principal_amount: data.principal_amount,
      currency: data.currency,
      interest_rate: data.interest_rate,
      term_months: data.term_months,
      start_date: data.start_date,
    })
    .eq("id", loanId);

  if (error) return { error: error.message };
  revalidatePath("/prestamos");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function registerLoanPayment(
  paymentId: string,
  amountPaid: number,
  fxRate?: number,
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("loan_payments")
    .update({
      status: "pagado",
      paid_date: new Date().toISOString().slice(0, 10),
      amount: amountPaid,
      fx_rate: fxRate ?? null,
    })
    .eq("id", paymentId);

  if (error) return { error: error.message };
  revalidatePath("/prestamos");
  revalidatePath("/dashboard");
  return { success: true };
}
