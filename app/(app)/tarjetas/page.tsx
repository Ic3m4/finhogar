import { CreditCard } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/shared/empty-state";
import { CardFormDialog, InstallmentFormDialog } from "@/components/cards/card-form-dialogs";
import { PayInstallmentButton } from "@/components/cards/pay-installment-button";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function TarjetasPage() {
  const { householdId } = await getCurrentHousehold();
  if (!householdId) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("cards")
    .select("id, name, bank, closing_day, due_day, card_installments(id, concept, total_amount, installments_total, installments_paid, first_due_date)")
    .eq("household_id", householdId)
    .order("name");

  type Installment = {
    id: string; concept: string; total_amount: number;
    installments_total: number; installments_paid: number; first_due_date: string | null;
  };
  type CardRow = {
    id: string;
    name: string;
    bank: string | null;
    closing_day: number | null;
    due_day: number | null;
    card_installments: Installment[];
  };
  const cards = (data ?? []) as unknown as CardRow[];

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium">Tarjetas</h1>
          <p className="text-sm text-muted-foreground">
            Consumos en cuotas, cuotas restantes y vencimientos por tarjeta.
          </p>
        </div>
        <div className="flex gap-2">
          <CardFormDialog />
          <InstallmentFormDialog cards={(cards ?? []).map((c) => ({ id: c.id, name: c.name }))} />
        </div>
      </div>

      {(cards ?? []).length === 0 ? (
        <Card><EmptyState icon={CreditCard} title="Todavía no agregaste tarjetas" description="Sumá tu primera tarjeta para empezar a registrar compras en cuotas." /></Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {cards.map((card) => {
            const installments = card.card_installments ?? [];
            return (
              <Card key={card.id} className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{card.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {card.bank ?? "Sin banco"}
                      {card.closing_day ? ` · cierra el ${card.closing_day}` : ""}
                      {card.due_day ? ` · vence el ${card.due_day}` : ""}
                    </p>
                  </div>
                </div>

                {installments.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Sin cuotas activas.</p>
                ) : (
                  <div className="space-y-3">
                    {installments.map((inst) => (
                      <div key={inst.id} className="rounded-lg bg-muted/50 p-3 space-y-2">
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
                          <PayInstallmentButton
                            installmentId={inst.id}
                            paid={inst.installments_paid}
                            total={inst.installments_total}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
