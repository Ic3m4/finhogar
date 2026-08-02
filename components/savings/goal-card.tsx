"use client";

import * as React from "react";
import { Pencil, Landmark } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EditGoalDialog, type EditableGoal } from "@/components/savings/savings-form-dialogs";
import { formatCurrency, formatDate } from "@/lib/utils";

export function GoalCard({ goal, total }: { goal: EditableGoal; total: number }) {
  const [open, setOpen] = React.useState(false);
  const pct = Math.min(100, (total / Number(goal.target_amount)) * 100);

  return (
    <Card className="p-5 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">{goal.name}</p>
        <div className="flex items-center gap-2">
          {goal.target_date && (
            <p className="text-xs text-muted-foreground">Meta: {formatDate(goal.target_date)}</p>
          )}
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setOpen(true)}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
      <Progress value={pct} />
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{Math.round(pct)}%</span>
        <span className="tabular-nums">
          {formatCurrency(total, goal.currency)} / {formatCurrency(goal.target_amount, goal.currency)}
        </span>
      </div>
      {goal.bank_account && (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Landmark className="h-3 w-3" /> {goal.bank_account}
        </p>
      )}

      <EditGoalDialog goal={goal} open={open} onOpenChange={setOpen} />
    </Card>
  );
}
