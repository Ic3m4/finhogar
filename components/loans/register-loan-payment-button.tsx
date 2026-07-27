"use client";

import * as React from "react";
import { toast } from "sonner";
import { registerLoanPayment } from "@/lib/actions/loans";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";

export function RegisterLoanPaymentButton({
  paymentId,
  scheduledAmount,
  installmentNumber,
}: {
  paymentId: string;
  scheduledAmount: number;
  installmentNumber: number;
}) {
  const [open, setOpen] = React.useState(false);
  const [amount, setAmount] = React.useState(String(scheduledAmount));
  const [submitting, setSubmitting] = React.useState(false);

  async function handleConfirm() {
    const parsed = Number(amount);
    if (!parsed || parsed <= 0) {
      toast.error("Ingresá un monto válido");
      return;
    }
    setSubmitting(true);
    const res = await registerLoanPayment(paymentId, parsed);
    setSubmitting(false);
    if (res?.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Cuota registrada");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">Registrar pago</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Registrar pago de la cuota {installmentNumber}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="paid_amount">Monto realmente pagado</Label>
            <Input
              id="paid_amount"
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Si pagaste un monto distinto al de la cuota programada, corregilo acá — el saldo
              pendiente del préstamo se recalcula con este valor.
            </p>
          </div>
          <DialogFooter>
            <Button onClick={handleConfirm} disabled={submitting}>
              {submitting ? "Guardando..." : "Confirmar pago"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
