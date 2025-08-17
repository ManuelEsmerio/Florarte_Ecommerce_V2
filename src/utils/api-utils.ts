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
    message: null, // No hay mensaje de error en una respuesta exitosa
    errorCode: null,
  }, { status });
}

/**
 * Genera una respuesta de error estandarizada y registra el error.
 * @param error - El objeto de error.
 * @param status - El código de estado HTTP (por defecto 500).
 * @returns Un objeto NextResponse.
 */
export function errorHandler(error: any, status: number = 500) {
  const errorMessage = error instanceof Error ? error.message : "Ocurrió un error inesperado.";
  const errorCode = error.code || null; // Captura el código de error si existe

  console.error(`[API Error]: ${errorMessage}`, { status, code: errorCode, errorObj: error });

  return NextResponse.json({
    success: false,
    data: null,
    message: errorMessage,
    errorCode: errorCode,
  }, { status });
}
