import { CreditCard } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { CardFormDialog, InstallmentFormDialog } from "@/components/cards/card-form-dialogs";
import { CardWithInstallments } from "@/components/cards/card-with-installments";
import { getCurrentHousehold } from "@/lib/data/household";
import { createClient } from "@/lib/supabase/server";

export default async function TarjetasPage() {
  const { householdId } = await getCurrentHousehold();
  if (!householdId) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("cards")
    .select("id, name, bank, closing_day, due_day, card_installments(id, concept, total_amount, installments_total, installments_paid, first_due_date, category_id)")
    .eq("household_id", householdId)
    .order("name");

  type Installment = {
    id: string; concept: string; total_amount: number;
    installments_total: number; installments_paid: number; first_due_date: string | null;
    category_id: string | null;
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
  const cardOptions = cards.map((c) => ({
    id: c.id, name: c.name, closing_day: c.closing_day, due_day: c.due_day,
  }));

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
          <InstallmentFormDialog cards={cardOptions} />
        </div>
      </div>

      {cards.length === 0 ? (
        <Card><EmptyState icon={CreditCard} title="Todavía no agregaste tarjetas" description="Sumá tu primera tarjeta para empezar a registrar compras en cuotas." /></Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {cards.map((card) => (
            <CardWithInstallments
              key={card.id}
              card={card}
              installments={card.card_installments ?? []}
              allCards={cardOptions}
            />
          ))}
        </div>
      )}
    </div>
  );
}
