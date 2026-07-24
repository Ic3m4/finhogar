"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { registerLoanPayment } from "@/lib/actions/loans";

export function RegisterLoanPaymentButton({ paymentId }: { paymentId: string }) {
  return (
    <Button
      size="sm"
      variant="outline"
      onClick={async () => {
        const res = await registerLoanPayment(paymentId);
        if (res?.error) toast.error(res.error);
        else toast.success("Cuota registrada como pagada");
      }}
    >
      Registrar pago
    </Button>
  );
}
