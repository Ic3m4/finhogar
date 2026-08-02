import { z } from "zod";

export const goalSchema = z.object({
  name: z.string().min(2, "Ingresá un nombre"),
  target_amount: z.coerce.number().positive("Tiene que ser mayor a 0"),
  target_date: z.string().optional().or(z.literal("")),
  currency: z.enum(["ARS", "USD"]).default("ARS"),
  bank_account: z.string().optional().or(z.literal("")),
});
export type GoalFormValues = z.infer<typeof goalSchema>;

export const contributionSchema = z.object({
  goal_id: z.string().uuid("Elegí un objetivo"),
  amount: z.coerce.number().positive("Tiene que ser mayor a 0"),
  contribution_date: z.string().min(1),
});
export type ContributionFormValues = z.infer<typeof contributionSchema>;
