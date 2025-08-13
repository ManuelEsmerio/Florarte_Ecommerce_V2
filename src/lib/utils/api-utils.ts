
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

/**
 * Devuelve una respuesta JSON estandarizada para casos de éxito.
 * @param data - Los datos a enviar en la respuesta.
 * @param status - El código de estado HTTP (por defecto 200).
 * @returns Un objeto NextResponse.
 */
export const successResponse = (data: any, status: number = 200): NextResponse => {
  return new NextResponse(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
};

/**
 * Maneja errores y devuelve una respuesta JSON estandarizada.
 * @param error - El error capturado.
 * @param status - El código de estado HTTP opcional.
 * @returns Un objeto NextResponse.
 */
export const errorHandler = (error: unknown, status?: number): NextResponse => {
  console.error('API Error:', error);

  if (error instanceof ZodError) {
    const firstError = error.errors[0]?.message || 'Datos de entrada inválidos.';
    return new NextResponse(
      JSON.stringify({ message: firstError, errors: error.flatten() }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
  
  if (error && typeof error === 'object' && 'code' in error) {
      const dbError = error as { code: string, message: string };
      // Devuelve el mensaje de error real de la base de datos para facilitar la depuración, especialmente para el admin.
      return new NextResponse(
        JSON.stringify({ 
          message: `Error de base de datos (${dbError.code}): ${dbError.message}`,
          code: dbError.code 
        }),
        { status: status || 400, headers: { 'Content-Type': 'application/json' } }
      );
  }
  
  if (error instanceof Error) {
     return new NextResponse(
      JSON.stringify({ message: error.message || 'Ha ocurrido un error en el servidor.' }),
      { status: status || 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
  
  return new NextResponse(
    JSON.stringify({ message: 'Un error inesperado ha ocurrido.' }),
    { status: 500, headers: { 'Content-Type': 'application/json' } }
  );
};
