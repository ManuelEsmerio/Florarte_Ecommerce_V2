
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Formatea un rango de tiempo para la UI.
 * @param dbValue El valor de la base de datos (ej: "9-13").
 * @returns Una cadena formateada (ej: "09:00 AM - 01:00 PM").
 */
export function formatTimeSlotForUI(dbValue: string | null | undefined): string {
  if (!dbValue || !dbValue.includes('-')) return "No especificado";

  try {
    const [start, end] = dbValue.split("-").map(Number);

    if(isNaN(start) || isNaN(end)) return "No especificado";

    const toAmPm = (hour: number) => {
      const suffix = hour >= 12 ? "PM" : "AM";
      const h12 = hour % 12 === 0 ? 12 : hour % 12;
      return `${h12.toString().padStart(2, "0")}:00 ${suffix}`;
    };

    return `${toAmPm(start)} - ${toAmPm(end)}`;
  } catch (error) {
    console.error("Error formatting time slot:", error);
    return dbValue; // Devuelve el original si hay un error
  }
}

export function parseTimeSlotFromUI(uiValue: string | null | undefined): string {
  if (!uiValue || !uiValue.includes("-")) return "No especificado";

  try {
    const [startStr, endStr] = uiValue.split(" - ").map(s => s.trim());

    const to24Hour = (timeStr: string): number => {
      const [hourPart, suffix] = timeStr.split(" ");
      const [hour] = hourPart.split(":").map(Number);

      if (isNaN(hour)) throw new Error("Hora inválida");

      if (suffix === "AM") {
        return hour === 12 ? 0 : hour;
      } else if (suffix === "PM") {
        return hour === 12 ? 12 : hour + 12;
      } else {
        throw new Error("Formato AM/PM inválido");
      }
    };

    const start = to24Hour(startStr);
    const end = to24Hour(endStr);

    return `${start}-${end}`;
  } catch (error) {
    console.error("Error parsing time slot:", error);
    return "No especificado";
  }
}


// utils/dates.ts

function parseToUTCDate(input: unknown): Date | null {
  if (!input) return null;

  // Ya es Date válido
  if (input instanceof Date && !isNaN(input.getTime())) return input;

  if (typeof input !== "string") return null;
  const s = input.trim();
  if (!s || s === "0000-00-00") return null;

  // 1) ISO completo (ej. 2025-08-31T00:00:00.000Z)
  // new Date(s) es válido; lo dejamos tal cual en UTC
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) {
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }

  // 2) Solo fecha MySQL (YYYY-MM-DD) -> creamos Date en UTC
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const [_, y, mo, d] = m;
  const date = new Date(Date.UTC(+y, +mo - 1, +d));
  if (isNaN(date.getTime())) return null;
  return date;
}

export function formatDateIntl(input: unknown): string {
  const date = parseToUTCDate(input);
  if (!date) return "";
  // Formatea en UTC para evitar "off-by-one"
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatDateIntlCapitalized(input: unknown): string {
  const s = formatDateIntl(input);
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

