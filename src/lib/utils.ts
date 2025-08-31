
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
