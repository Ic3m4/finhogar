import { z } from "zod";

export const expenseSchema = z.object({
  concept: z.string().min(2, "Ingresá un concepto"),
  amount: z.coerce.number().positive("El monto tiene que ser mayor a 0"),
  currency: z.enum(["ARS", "USD"]).default("ARS"),
  category_id: z.string().uuid().optional().or(z.literal("")),
  expense_date: z.string().min(1, "Elegí una fecha"),
  due_date: z.string().optional().or(z.literal("")),
  status: z.enum(["pendiente", "pagado", "vencido"]).default("pendiente"),
  payment_method: z.string().optional().or(z.literal("")),
  responsible_user_id: z.string().uuid().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
  is_fixed: z.boolean().default(false),
  is_split: z.boolean().default(false),
  split_percentage: z.coerce.number().min(0).max(100).default(50),
});

export type ExpenseFormValues = z.infer<typeof expenseSchema>;
