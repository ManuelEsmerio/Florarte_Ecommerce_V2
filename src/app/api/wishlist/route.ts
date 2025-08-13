
import { NextRequest } from 'next/server';
import { getDecodedToken } from '@/lib/utils/auth';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { wishlistService } from '@/lib/services/wishlist.service';
import { z } from 'zod';

// GET /api/wishlist
export async function GET(req: NextRequest) {
    const decodedToken = await getDecodedToken(req);
    if (!decodedToken || !decodedToken.dbId) {
        return errorHandler(new Error('No autorizado'), 401);
    }

    try {
        const wishlistItems = await wishlistService.getWishlistByUserId(decodedToken.dbId);
        const productIds = wishlistItems.map(item => item.id);
        return successResponse({ wishlistItems, productIds });
    } catch (error) {
        return errorHandler(error);
    }
}

const wishlistActionSchema = z.object({
  productId: z.number(),
});

// POST /api/wishlist (add product)
export async function POST(req: NextRequest) {
    const decodedToken = await getDecodedToken(req);
    if (!decodedToken || !decodedToken.dbId) {
        return errorHandler(new Error('No autorizado'), 401);
    }
    
    try {
        const body = await req.json();
        const validation = wishlistActionSchema.safeParse(body);
        if(!validation.success) {
            return errorHandler(validation.error);
        }

        const { productId } = validation.data;
        await wishlistService.addProductToWishlist(decodedToken.dbId, productId);

        return successResponse({ success: true, message: 'Producto añadido a la lista de deseos.' });

    } catch (error) {
        return errorHandler(error);
    }
}


// DELETE /api/wishlist (remove product)
export async function DELETE(req: NextRequest) {
    const decodedToken = await getDecodedToken(req);
    if (!decodedToken || !decodedToken.dbId) {
        return errorHandler(new Error('No autorizado'), 401);
    }
    
    try {
        const body = await req.json();
        const validation = wishlistActionSchema.safeParse(body);
        if(!validation.success) {
            return errorHandler(validation.error);
        }

        const { productId } = validation.data;
        await wishlistService.removeProductFromWishlist(decodedToken.dbId, productId);

        return successResponse({ success: true, message: 'Producto eliminado de la lista de deseos.' });
    } catch (error) {
        return errorHandler(error);
    }
}
