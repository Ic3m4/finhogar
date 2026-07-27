import { z } from "zod";

export const serviceSchema = z.object({
  name: z.string().min(2, "Ingresá un nombre"),
  category_id: z.string().uuid().optional().or(z.literal("")),
  provider: z.string().optional().or(z.literal("")),
  billing_cycle: z.string().default("mensual"),
  due_day: z.coerce.number().int().min(1).max(31).optional(),
  default_amount: z.coerce.number().min(0).optional(),
  active: z.boolean().default(true),
});
export type ServiceFormValues = z.infer<typeof serviceSchema>;

export const generateExpensesSchema = z.object({
  amount: z.coerce.number().positive("Ingresá un monto mayor a 0"),
  months: z.coerce.number().int().min(1).max(24).default(12),
});
export type GenerateExpensesFormValues = z.infer<typeof generateExpensesSchema>;
