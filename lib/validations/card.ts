import { z } from "zod";

export const cardSchema = z.object({
  name: z.string().min(2, "Ingresá un nombre"),
  bank: z.string().optional().or(z.literal("")),
  closing_day: z.coerce.number().int().min(1).max(31).optional(),
  due_day: z.coerce.number().int().min(1).max(31).optional(),
});
export type CardFormValues = z.infer<typeof cardSchema>;

export const installmentSchema = z.object({
  card_id: z.string().uuid("Elegí una tarjeta"),
  concept: z.string().min(2, "Ingresá un concepto"),
  total_amount: z.coerce.number().positive("El monto tiene que ser mayor a 0"),
  installments_total: z.coerce.number().int().min(1).default(1),
  installments_paid: z.coerce.number().int().min(0).default(0),
  first_due_date: z.string().optional().or(z.literal("")),
  category_id: z.string().uuid().optional().or(z.literal("")),
});
export type InstallmentFormValues = z.infer<typeof installmentSchema>;
