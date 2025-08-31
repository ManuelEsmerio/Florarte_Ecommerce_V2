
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

// utils/formatDate.ts
export function formatDateIntl(dateString: string): string {
  if (!dateString) return "";

  // Acepta "YYYY-MM-DD" (y recorta espacios)
  const trimmed = dateString.trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!m) return ""; // o lanza error si prefieres

  const year = Number(m[1]);
  const month = Number(m[2]); // 1..12
  const day = Number(m[3]);   // 1..31

  // Construye la fecha en zona local sin depender del parser nativo
  const date = new Date(year, month - 1, day);

  // Valida que sea una fecha real (p.ej., 2025-02-31 es inválida)
  if (
    isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return ""; // o lanza error con mensaje propio
  }

  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

// Variante con mes capitalizado (opcional)
export function formatDateIntlCapitalized(dateString: string): string {
  const s = formatDateIntl(dateString);
  return s ? s.replace(/\b([a-záéíóúñ])/g, c => c.toUpperCase()) : s;
}

