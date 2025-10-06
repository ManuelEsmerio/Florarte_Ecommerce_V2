// src/app/api/cart/add/route.ts
import { type NextRequest } from 'next/server';
import { cartService } from '@/services/cartService';
import { getIdentity, toIntOrThrow, toIntOrNull } from '@/utils/request-utils';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { productService } from '@/services/productService';

/**
 * POST /api/cart/add
 * Endpoint para agregar un artículo al carrito.
 */
export async function POST(req: NextRequest) {
  try {
    const { userId, sessionId } = await getIdentity(req);

    if (!sessionId && !userId) {
      throw new Error("Se requiere una sesión o un usuario para modificar el carrito.");
    }

    const formData = await req.formData();

    // Extraer datos del FormData
    const productId = toIntOrThrow(formData.get('productId'), 'productId');
    const quantity = toIntOrThrow(formData.get('quantity'), 'quantity');
    const variantId = toIntOrNull(formData.get('variantId'));
    const isComplement = formData.get('isComplement') === 'true';
    const parentCartItemId = formData.get('parentCartItemId') as string | null;
    const customPhotoFile = formData.get('customPhotoFile') as File | null;
    
    if (quantity < 1) {
      throw new Error('La cantidad debe ser al menos 1.');
    }

    // Obtener el producto para saber su precio
    const product = await productService.getCompleteProductDetailsBySlug(String(productId)); // Asumimos que el productId puede ser slug o id. El servicio debe manejarlo.
    if (!product) {
      throw new Error('Producto no encontrado.');
    }
    
    let unitPrice = product.price;
    if (variantId) {
      const variant = product.variants?.find(v => v.id === variantId);
      if (variant) {
        unitPrice = variant.sale_price ?? variant.price;
      }
    } else if (product.sale_price) {
        unitPrice = product.sale_price;
    }

    const result = await cartService.upsertItem({
      sessionId,
      userId,
      productId,
      variantId,
      quantity,
      unitPrice,
      customPhotoUrl: null,
      customPhotoFile: customPhotoFile,
      isComplement,
      parentCartItemId
    });

    // El resultado ahora es más simple, se ajusta a lo que devuelve el SP Lite
    return successResponse({
        cart_item_id: result.cart_item_id,
        quantity: result.quantity,
        message: result.message,
    }, 200);

  } catch (error: any) {
    return errorHandler(error, 400);
  }
}
