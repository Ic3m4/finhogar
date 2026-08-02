import { Target } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { GoalFormDialog, ContributionFormDialog } from "@/components/savings/savings-form-dialogs";
import { GoalCard } from "@/components/savings/goal-card";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";

export default async function ObjetivosPage() {
  const { householdId } = await getCurrentHousehold();
  if (!householdId) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("savings_goals")
    .select("id, name, target_amount, target_date, currency, bank_account, savings_contributions(amount)")
    .eq("household_id", householdId)
    .order("name");

  type GoalRow = {
    id: string;
    name: string;
    target_amount: number;
    target_date: string | null;
    currency: string;
    bank_account: string | null;
    savings_contributions: { amount: number }[];
  };
  const goals = (data ?? []) as unknown as GoalRow[];

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-lg font-medium">Objetivos</h1>
          <p className="text-sm text-muted-foreground">
            Metas de ahorro compartidas, con fecha objetivo y progreso.
          </p>
        </div>
        <div className="flex gap-2">
          <ContributionFormDialog goals={goals.map((g) => ({ id: g.id, name: g.name }))} />
          <GoalFormDialog />
        </div>
      </div>

      {goals.length === 0 ? (
        <Card><EmptyState icon={Target} title="Todavía no creaste objetivos" description="Definí una meta, por ejemplo unas vacaciones o un fondo de emergencia." /></Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {goals.map((goal) => {
            const total = (goal.savings_contributions ?? []).reduce((s, c) => s + Number(c.amount), 0);
            return (
              <GoalCard
                key={goal.id}
                goal={{
                  id: goal.id,
                  name: goal.name,
                  target_amount: goal.target_amount,
                  target_date: goal.target_date,
                  currency: goal.currency,
                  bank_account: goal.bank_account,
                }}
                total={total}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
