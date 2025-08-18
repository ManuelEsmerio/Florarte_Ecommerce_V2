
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


export function errorHandler(error: unknown, status: number = 500) {
  let errorMessage = "Ocurrió un error inesperado en el servidor.";
  let errorCode: string | null = null;

  // Analizamos el tipo de error para dar la mejor respuesta posible.
  if (error instanceof Error) {
    errorMessage = error.message;
  } else if (typeof error === 'object' && error !== null && 'message' in error) {
    errorMessage = String((error as { message: unknown }).message);
  } else if (typeof error === 'string') {
    errorMessage = error;
  }

  // Intentamos extraer un 'code' si existe en el objeto de error.
  if (typeof error === 'object' && error !== null && 'code' in error) {
    errorCode = String((error as { code: unknown }).code);
  }

  // Es una buena práctica registrar el error completo en la consola del servidor para depuración.
  console.error(`[API Error]: Status ${status} | Code: ${errorCode} | Message: ${errorMessage}`, { originalError: error });

  return NextResponse.json({
    success: false,
    data: null,
    message: errorMessage,
    errorCode: errorCode,
  }, { status });
}