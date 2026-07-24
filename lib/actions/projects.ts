"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentHousehold } from "@/lib/data/household";
import { projectSchema } from "@/lib/validations/project";

export async function createHomeProject(values: unknown) {
  const parsed = projectSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const { householdId } = await getCurrentHousehold();
  if (!householdId) return { error: "No se encontró tu hogar" };

  const supabase = await createClient();
  const data = parsed.data;

  const { error } = await supabase.from("home_projects").insert({
    household_id: householdId,
    name: data.name,
    budget: data.budget ?? null,
    actual_cost: data.actual_cost ?? null,
    provider: data.provider || null,
    status: data.status,
    due_date: data.due_date || null,
  });

  if (error) return { error: error.message };
  revalidatePath("/refacciones");
  return { success: true };
}

export async function updateProjectStatus(
  projectId: string,
  status: "planificado" | "en_progreso" | "finalizado",
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("home_projects")
    .update({ status })
    .eq("id", projectId);

  if (error) return { error: error.message };

  await supabase.from("project_history").insert({
    project_id: projectId,
    event: `Estado actualizado a "${status}"`,
  });

  revalidatePath("/refacciones");
  return { success: true };
}
