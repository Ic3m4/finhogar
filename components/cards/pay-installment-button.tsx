"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { payNextInstallment } from "@/lib/actions/cards";

export function PayInstallmentButton({
  installmentId,
  paid,
  total,
}: {
  installmentId: string;
  paid: number;
  total: number;
}) {
  if (paid >= total) return null;

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={async () => {
        const res = await payNextInstallment(installmentId, paid);
        if (res?.error) toast.error(res.error);
        else toast.success("Cuota registrada");
      }}
    >
      Pagar cuota {paid + 1}/{total}
    </Button>
  );
}
