"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";

export function FxRateBadge() {
  const [rate, setRate] = React.useState<{ compra: number; venta: number } | null>(null);
  const [error, setError] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/fx-rate")
      .then((res) => res.json())
      .then((data) => {
        if (data.error) setError(true);
        else setRate(data);
      })
      .catch(() => setError(true));
  }, []);

  if (error) {
    return <Badge variant="outline">Dólar no disponible</Badge>;
  }

  if (!rate) {
    return <Badge variant="outline">Cargando cotización...</Badge>;
  }

  return (
    <Badge variant="default">
      Dólar blue: ${rate.compra} / ${rate.venta}
    </Badge>
  );
}
