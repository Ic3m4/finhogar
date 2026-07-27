import { z } from "zod";

export const incomeSchema = z.object({
  source: z.string().min(2, "Ingresá una fuente (ej: Sueldo, Freelance)"),
  amount: z.coerce.number().positive("El monto tiene que ser mayor a 0"),
  currency: z.enum(["ARS", "USD"]).default("ARS"),
  income_date: z.string().min(1, "Elegí una fecha"),
  user_id: z.string().uuid().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});
export type IncomeFormValues = z.infer<typeof incomeSchema>;
