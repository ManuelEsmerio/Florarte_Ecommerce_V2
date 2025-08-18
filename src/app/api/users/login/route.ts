// src/app/api/users/login/route.ts
// Este archivo ya no es necesario para el login con Firebase, 
// pero se mantiene por si se necesita una ruta de login interna en el futuro.
// La lógica de login real ahora está en AuthContext.
import { NextRequest } from 'next/server';
import { errorHandler, successResponse } from '@/utils/api-utils';

export async function POST(req: NextRequest) {
  try {
    return successResponse({ message: "La autenticación ahora se maneja en el cliente con Firebase." }, 200);
  } catch (error: any) {
    return errorHandler(error, 500);
  }
}
