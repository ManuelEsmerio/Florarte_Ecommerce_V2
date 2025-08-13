
import { NextRequest } from 'next/server';
import { getDecodedToken } from '@/lib/utils/auth';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { userService } from '@/lib/services/user.service';
import { z } from 'zod';

const addressSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(3),
  recipientName: z.string().min(3),
  phone: z.string().length(10),
  streetName: z.string().min(3),
  streetNumber: z.string().min(1),
  interiorNumber: z.string().optional(),
  neighborhood: z.string().min(3),
  city: z.string().min(3),
  state: z.string().min(3),
  postalCode: z.string().min(5),
  addressType: z.enum(['casa', 'hotel', 'restaurante', 'oficina', 'hospital', 'capilla-funeral', 'escuela-universidad', 'banco', 'departamento', 'otro']),
  reference_notes: z.string().optional(),
});

type RouteParams = {
    params: {
        id: string
    }
}

// POST /api/users/[id]/addresses - Add a new address
export async function POST(req: NextRequest, { params }: RouteParams) {
    const decodedToken = await getDecodedToken(req);
    const userId = Number(params.id);

    if (!decodedToken || decodedToken.dbId !== userId) {
        return errorHandler(new Error('No autorizado'), 403);
    }
    
    try {
        const body = await req.json();
        const validation = addressSchema.omit({ id: true }).safeParse(body);
        if (!validation.success) {
            return errorHandler(validation.error);
        }
        
        await userService.addAddress(userId, validation.data);
        const updatedUser = await userService.findById(userId);

        return successResponse(updatedUser);
    } catch (error) {
        return errorHandler(error);
    }
}

// PUT /api/users/[id]/addresses - Update an existing address
export async function PUT(req: NextRequest, { params }: RouteParams) {
    const decodedToken = await getDecodedToken(req);
    const userId = Number(params.id);

    if (!decodedToken || decodedToken.dbId !== userId) {
        return errorHandler(new Error('No autorizado'), 403);
    }
    
    try {
        const body = await req.json();
        const validation = addressSchema.safeParse(body);
         if (!validation.success || !validation.data.id) {
            return errorHandler(new Error('Datos de dirección inválidos o falta el ID.'));
        }
        
        await userService.updateAddress(validation.data.id, validation.data);
        const updatedUser = await userService.findById(userId);

        return successResponse(updatedUser);
    } catch (error) {
        return errorHandler(error);
    }
}

// DELETE /api/users/[id]/addresses - Delete an address
export async function DELETE(req: NextRequest, { params }: RouteParams) {
    const decodedToken = await getDecodedToken(req);
    const userId = Number(params.id);

    if (!decodedToken || decodedToken.dbId !== userId) {
        return errorHandler(new Error('No autorizado'), 403);
    }

    try {
        const { addressId } = await req.json();
        if (!addressId) {
            return errorHandler(new Error('Falta el ID de la dirección.'));
        }

        await userService.deleteAddress(addressId);
        const updatedUser = await userService.findById(userId);

        return successResponse(updatedUser);
    } catch (error) {
        return errorHandler(error);
    }
}
