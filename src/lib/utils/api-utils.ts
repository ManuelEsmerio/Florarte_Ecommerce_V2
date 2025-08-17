
import { NextResponse } from 'next/server';

/**
 * Genera una respuesta de éxito estandarizada.
 * @param data - Los datos a incluir en la respuesta.
 * @param status - El código de estado HTTP (por defecto 200).
 * @returns Un objeto NextResponse.
 */
export function successResponse(data: any, status: number = 200) {
  return NextResponse.json({
    success: true,
    data: data,
    message: null,
    errorCode: null,
  }, { status });
}
