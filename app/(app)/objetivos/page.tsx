import { Target } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/shared/empty-state";
import { GoalFormDialog, ContributionFormDialog } from "@/components/savings/savings-form-dialogs";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function ObjetivosPage() {
  const { householdId } = await getCurrentHousehold();
  if (!householdId) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("savings_goals")
    .select("id, name, target_amount, target_date, currency, savings_contributions(amount)")
    .eq("household_id", householdId)
    .order("name");

  type GoalRow = {
    id: string;
    name: string;
    target_amount: number;
    target_date: string | null;
    currency: string;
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
          <ContributionFormDialog goals={(goals ?? []).map((g) => ({ id: g.id, name: g.name }))} />
          <GoalFormDialog />
        </div>
      </div>

      {(goals ?? []).length === 0 ? (
        <Card><EmptyState icon={Target} title="Todavía no creaste objetivos" description="Definí una meta, por ejemplo unas vacaciones o un fondo de emergencia." /></Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {(goals ?? []).map((goal) => {
            const contributions = (goal as unknown as { savings_contributions: { amount: number }[] }).savings_contributions ?? [];
            const total = contributions.reduce((s, c) => s + Number(c.amount), 0);
            const pct = Math.min(100, (total / Number(goal.target_amount)) * 100);
            return (
              <Card key={goal.id} className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{goal.name}</p>
                  {goal.target_date && (
                    <p className="text-xs text-muted-foreground">Meta: {formatDate(goal.target_date)}</p>
                  )}
                </div>
                <Progress value={pct} />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{Math.round(pct)}%</span>
                  <span className="tabular-nums">
                    {formatCurrency(total, goal.currency)} / {formatCurrency(goal.target_amount, goal.currency)}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
