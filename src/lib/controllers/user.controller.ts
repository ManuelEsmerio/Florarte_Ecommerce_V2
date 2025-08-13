

import {NextRequest} from 'next/server';
import {userService} from '../services/user.service';
import {errorHandler, successResponse} from '../utils/api-utils';
import {z} from 'zod';
import { DecodedToken } from '../utils/auth';

const updateProfileSchema = z.object({
  name: z.string().min(3),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  profilePic: z.string().optional().nullable(),
  role: z.enum(['customer', 'admin', 'delivery']).optional(),
  password: z.string().optional(),
});

const registerSchema = z.object({
  name: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['customer', 'admin', 'delivery']).optional(),
});


export const getCurrentUser = async (decodedToken: DecodedToken | null) => {
  if (!decodedToken || !decodedToken.dbId) {
    return errorHandler(new Error('No autorizado'), 401);
  }
  
  const user = await userService.findById(decodedToken.dbId);
  if (!user) {
    return errorHandler(new Error('Usuario no encontrado en la base de datos local.'), 404);
  }
  
  return successResponse(user);
};

export const getUserProfile = async (id: number, decodedToken: DecodedToken | null) => {
  try {
    if (!decodedToken || (decodedToken.dbId !== id && decodedToken.role !== 'admin')) {
      return errorHandler(new Error('No autorizado'), 403);
    }

    const user = await userService.findById(id);
    if (!user) {
       return errorHandler(new Error('Usuario no encontrado'), 404);
    }
    
    return successResponse(user);
  } catch (error) {
    return errorHandler(error);
  }
};

export const updateUserProfile = async (id: number, req: NextRequest, decodedToken: DecodedToken | null) => {
  try {
    // Authorization Check: Must be the user themselves or an admin.
    if (!decodedToken || !decodedToken.dbId || (decodedToken.dbId !== id && decodedToken.role !== 'admin')) {
      return errorHandler(new Error('Acción no autorizada para modificar este perfil.'), 403);
    }

    const body = await req.json();
    const validation = updateProfileSchema.safeParse(body);
    if (!validation.success) {
      return errorHandler(validation.error, 400);
    }
    
    const finalData = { ...validation.data };
    
    // Business Logic: Prevent a user from changing their own role, even an admin.
    if (decodedToken.dbId === id && finalData.role && finalData.role !== decodedToken.role) {
      return errorHandler(new Error('No puedes cambiar tu propio rol.'), 403);
    }
    
    const updatedUser = await userService.update(
      id,
      decodedToken.dbId, // actorId
      finalData
    );
    return successResponse(updatedUser);
  } catch (error) {
    return errorHandler(error);
  }
};


export const deleteUser = async (
  req: NextRequest,
  {params}: {params: {id: string}},
  decodedToken: DecodedToken | null
) => {
  try {
    const userIdToDelete = Number(params.id);

    if (!decodedToken || !decodedToken.dbId) {
      return errorHandler(new Error('Token no válido'), 401);
    }
    
    const isOwner = decodedToken.dbId === userIdToDelete;
    const isAdminDeletingOther = decodedToken.role === 'admin' && !isOwner;

    if (!isOwner && !isAdminDeletingOther) {
       return errorHandler(new Error('Acción no permitida.'), 403);
    }
    
    if (decodedToken.role === 'admin' && isOwner) {
       return errorHandler(
        new Error(
          'Un administrador no puede eliminar su propia cuenta. Por favor, contacta a otro administrador.'
        ),
        403
      );
    }
    
    const success = await userService.delete(userIdToDelete, decodedToken.dbId);
    if(!success) {
       return errorHandler(new Error('Usuario no encontrado o ya eliminado.'), 404);
    }

    return new Response(null, {status: 204});
  } catch (error) {
    console.error("Error deleting user:", error);
    return errorHandler(error);
  }
};

export const register = async (req: NextRequest) => {
  try {
    const body = await req.json();
    const validation = registerSchema.safeParse(body);
    if (!validation.success) {
      return errorHandler(validation.error, 400);
    }

    const { name, email, password, role } = validation.data;
    
    // Ensure public registration can only create customers
    const finalRole = role && role !== 'customer' ? 'customer' : 'customer';

    const newUser = await userService.create({
      name,
      email,
      password,
      role: finalRole,
    });

    return successResponse(newUser, 201);
  } catch (error) {
    return errorHandler(error);
  }
};
