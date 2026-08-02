"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentHousehold } from "@/lib/data/household";

export interface SetGridCellInput {
  serviceId: string;
  year: number;
  month: number; // 0-11
  amount: number;
  status: "pendiente" | "pagado";
  paidFrom: "conjunta" | "individual" | null;
  responsibleUserId: string | null;
}

export async function setGridCellPayment(input: SetGridCellInput) {
  const { householdId } = await getCurrentHousehold();
  if (!householdId) return { error: "No se encontró tu hogar" };

  if (!input.amount || input.amount <= 0) {
    return { error: "Ingresá un monto válido" };
  }

  const supabase = await createClient();

  const { data: service, error: serviceError } = await supabase
    .from("services")
    .select("name, category_id, due_day")
    .eq("id", input.serviceId)
    .single();

  if (serviceError || !service) return { error: "No se encontró el servicio" };

  const day = Math.min(service.due_day || 1, 28);
  const expenseDate = new Date(input.year, input.month, day).toISOString().slice(0, 10);
  const monthStart = new Date(input.year, input.month, 1).toISOString().slice(0, 10);
  const monthEnd = new Date(input.year, input.month + 1, 0).toISOString().slice(0, 10);

  const { data: existing } = await supabase
    .from("expenses")
    .select("id")
    .eq("household_id", householdId)
    .eq("service_id", input.serviceId)
    .gte("expense_date", monthStart)
    .lte("expense_date", monthEnd)
    .maybeSingle();

  const payload = {
    household_id: householdId,
    service_id: input.serviceId,
    category_id: service.category_id,
    concept: service.name,
    amount: input.amount,
    currency: "ARS",
    expense_date: expenseDate,
    due_date: expenseDate,
    status: input.status,
    is_fixed: true,
    paid_from: input.paidFrom,
    responsible_user_id: input.paidFrom === "individual" ? input.responsibleUserId : null,
  };

  if (existing) {
    const { error } = await supabase.from("expenses").update(payload).eq("id", existing.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("expenses").insert(payload);
    if (error) return { error: error.message };
  }

  // Recuerda este monto como el habitual del servicio, para que la próxima vez ya aparezca precargado.
  await supabase.from("services").update({ default_amount: input.amount }).eq("id", input.serviceId);

  revalidatePath("/dashboard");
  revalidatePath("/gastos");
  revalidatePath("/servicios");
  return { success: true };
}
