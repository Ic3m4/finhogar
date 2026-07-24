import { z } from "zod";

export const projectSchema = z.object({
  name: z.string().min(2, "Ingresá un nombre"),
  budget: z.coerce.number().min(0).optional(),
  actual_cost: z.coerce.number().min(0).optional(),
  provider: z.string().optional().or(z.literal("")),
  status: z.enum(["planificado", "en_progreso", "finalizado"]).default("planificado"),
  due_date: z.string().optional().or(z.literal("")),
});
export type ProjectFormValues = z.infer<typeof projectSchema>;
