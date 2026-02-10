// src/app/api/users/login/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { allUsers } from '@/lib/data/user-data';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) return errorHandler(new Error('Email y contraseña son requeridos.'), 400);

    const user = allUsers.find(u => u.email === email);
    
    if (!user) {
        return errorHandler(new Error('Credenciales inválidas.'), 401);
    }
    
    // En una app real, aquí se verificaría la contraseña hasheada.
    // Para la demo, el inicio de sesión es exitoso si el usuario existe.
    
    // Devolvemos el objeto de usuario completo para que el frontend lo gestione.
    return successResponse(user);

  } catch (error) {
    return errorHandler(error, 401);
  }
}
