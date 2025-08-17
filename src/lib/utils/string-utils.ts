
/**
 * Divide un nombre completo en nombre(s) y apellido(s).
 * @param fullName El nombre completo a dividir.
 * @returns Un objeto con `firstName` y `lastName`.
 */
export function splitFullName(fullName: string): { firstName: string; lastName: string | null } {
  if (!fullName) {
    return { firstName: '', lastName: null };
  }

  const nameParts = fullName.trim().split(/\s+/);
  if (nameParts.length === 1) {
    return { firstName: nameParts[0], lastName: null };
  }
  
  const lastName = nameParts.pop() || null;
  const firstName = nameParts.join(' ');

  return { firstName, lastName };
}
