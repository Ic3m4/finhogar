"use client";

import * as React from "react";
import { Pencil } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PayInstallmentButton } from "@/components/cards/pay-installment-button";
import { EditCardDialog, type EditableCard } from "@/components/cards/edit-card-dialog";
import { EditInstallmentDialog } from "@/components/cards/edit-installment-dialog";
import type { CardOption } from "@/components/cards/installment-form";
import { formatCurrency, formatDate } from "@/lib/utils";

interface Installment {
  id: string;
  concept: string;
  total_amount: number;
  installments_total: number;
  installments_paid: number;
  first_due_date: string | null;
  category_id: string | null;
}

export function CardWithInstallments({
  card,
  installments,
  allCards,
}: {
  card: EditableCard;
  installments: Installment[];
  allCards: CardOption[];
}) {
  const [editCardOpen, setEditCardOpen] = React.useState(false);
  const [editingInstallment, setEditingInstallment] = React.useState<Installment | null>(null);

  return (
    <Card className="p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">{card.name}</p>
          <p className="text-xs text-muted-foreground">
            {card.bank ?? "Sin banco"}
            {card.closing_day ? ` · cierra el ${card.closing_day}` : ""}
            {card.due_day ? ` · vence el ${card.due_day}` : ""}
          </p>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditCardOpen(true)}>
          <Pencil className="h-3.5 w-3.5" />
        </Button>
      </div>

      {installments.length === 0 ? (
        <p className="text-sm text-muted-foreground">Sin cuotas activas.</p>
      ) : (
        <div className="space-y-3">
          {installments.map((inst) => (
            <button
              key={inst.id}
              onClick={() => setEditingInstallment(inst)}
              className="w-full text-left rounded-lg bg-muted/50 p-3 space-y-2 hover:bg-muted transition-colors"
            >
              <div className="flex justify-between text-sm">
                <span className="truncate">{inst.concept}</span>
                <span className="text-muted-foreground shrink-0 ml-2">
                  {formatCurrency(Number(inst.total_amount))}
                </span>
              </div>
              <Progress value={(inst.installments_paid / inst.installments_total) * 100} />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {inst.installments_paid}/{inst.installments_total} cuotas
                  {inst.first_due_date ? ` · desde ${formatDate(inst.first_due_date)}` : ""}
                </span>
                <span onClick={(e) => e.stopPropagation()}>
                  <PayInstallmentButton
                    installmentId={inst.id}
                    paid={inst.installments_paid}
                    total={inst.installments_total}
                  />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      <EditCardDialog card={card} open={editCardOpen} onOpenChange={setEditCardOpen} />
      {editingInstallment && (
        <EditInstallmentDialog
          installment={{ ...editingInstallment, card_id: card.id }}
          cards={allCards}
          open={!!editingInstallment}
          onOpenChange={(open) => !open && setEditingInstallment(null)}
        />
      )}
    </Card>
  );
}
