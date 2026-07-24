import { z } from "zod";

export const loanSchema = z.object({
  name: z.string().min(2, "Ingresá un nombre"),
  principal_amount: z.coerce.number().positive("Tiene que ser mayor a 0"),
  currency: z.enum(["ARS", "USD"]).default("USD"),
  term_months: z.coerce.number().int().min(1, "Ingresá la cantidad de cuotas"),
  interest_rate: z.coerce.number().min(0).default(0),
  start_date: z.string().min(1, "Elegí una fecha de inicio"),
});
export type LoanFormValues = z.infer<typeof loanSchema>;
