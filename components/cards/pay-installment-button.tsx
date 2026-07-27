"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { payNextInstallment, unpayInstallment } from "@/lib/actions/cards";

export function PayInstallmentButton({
  installmentId,
  paid,
  total,
}: {
  installmentId: string;
  paid: number;
  total: number;
}) {
  return (
    <div className="flex items-center gap-1">
      {paid > 0 && (
        <Button
          size="sm"
          variant="ghost"
          onClick={async () => {
            const res = await unpayInstallment(installmentId, paid);
            if (res?.error) toast.error(res.error);
            else toast.success("Cuota des-marcada");
          }}
        >
          Deshacer
        </Button>
      )}
      {paid < total && (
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
      )}
    </div>
  );
}
