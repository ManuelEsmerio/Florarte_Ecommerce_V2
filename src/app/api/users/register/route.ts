// src/app/api/users/register/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { allUsers } from '@/lib/data/user-data';
import { v4 as uuidv4 } from 'uuid';
import type { User } from '@/lib/definitions';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();
    if (!name || !email || !password) return errorHandler(new Error('Todos los campos son requeridos.'), 400);

    if (allUsers.find(u => u.email === email)) {
        return errorHandler(new Error('El correo electrónico ya está registrado.'), 409);
    }

    const newUser: User = {
        id: allUsers.length + 1,
        uid: uuidv4(),
        name,
        email,
        role: 'customer',
        loyalty_points: 0,
        created_at: new Date().toISOString(),
    };

    // Esto solo añade el usuario a la lista en memoria para la sesión actual del servidor.
    allUsers.push(newUser);
    
    // Devolvemos el nuevo usuario para que el frontend lo pueda usar para "iniciar sesión".
    return successResponse(newUser, 201);
    
  } catch (error) {
    return errorHandler(error, 500);
  }
}
