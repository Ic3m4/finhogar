import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: string = "ARS") {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export const MONTHS_ES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

/**
 * Calcula la primera fecha de vencimiento de una compra en cuotas, según el
 * día de cierre y el día de vencimiento de la tarjeta.
 * Ejemplo: cierre el día 20, vencimiento el día 10, compra hoy (26) ->
 * como ya pasó el cierre de este mes, la compra entra en el cierre del
 * próximo mes, y su primer vencimiento cae el mes siguiente a ese cierre.
 */
export function computeFirstDueDate(
  closingDay: number,
  dueDay: number,
  referenceDate: Date = new Date(),
): Date {
  let closingMonth = referenceDate.getMonth();
  const closingYear = referenceDate.getFullYear();

  if (referenceDate.getDate() > closingDay) {
    closingMonth += 1;
  }

  let dueMonth = closingMonth;
  if (dueDay <= closingDay) {
    dueMonth += 1;
  }

  const due = new Date(closingYear, dueMonth, dueDay);
  return due;
}
