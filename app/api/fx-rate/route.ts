import { NextResponse } from "next/server";

export const revalidate = 3600; // cachea 1 hora

export async function GET() {
  try {
    const res = await fetch("https://dolarapi.com/v1/dolares/blue", {
      next: { revalidate: 3600 },
    });

    if (!res.ok) throw new Error("No se pudo obtener la cotización");

    const data = await res.json();

    return NextResponse.json({
      compra: data.compra,
      venta: data.venta,
      fuente: "dolarapi.com",
      actualizado: data.fechaActualizacion ?? new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "No se pudo obtener la cotización en este momento" },
      { status: 502 },
    );
  }
}
