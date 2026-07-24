import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().min(2, "Ingresá un nombre"),
  type: z.enum(["expense", "service", "extra"]).default("expense"),
  default_split_user_id: z.string().uuid().optional().or(z.literal("")),
  default_split_percentage: z.coerce.number().min(0).max(100).default(50),
});
export type CategoryFormValues = z.infer<typeof categorySchema>;

export const householdSchema = z.object({
  name: z.string().min(2, "Ingresá un nombre"),
  currency_default: z.enum(["ARS", "USD"]).default("ARS"),
});
export type HouseholdFormValues = z.infer<typeof householdSchema>;
