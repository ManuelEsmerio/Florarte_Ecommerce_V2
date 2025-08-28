// src/services/cartService.ts
import { cartRepository } from '@/repositories/cartRepository';

interface AddItemParams {
  sessionId: string | null;
  userId: number | null;
  productId: number;
  variantId: number | null;
  quantity: number;
  customPhotoId: number | null;
  customPhotoUrl: string | null;
}

export const cartService = {
  /**
   * Agrega un artículo al carrito.
   * @param params - Los parámetros para agregar el artículo.
   * @returns El resultado de la operación del repositorio.
   */
  async addItem(params: AddItemParams) {
    if (!params.sessionId && !params.userId) {
      throw new Error('Se requiere una sesión o un usuario para agregar al carrito.');
    }
    
    // El servicio puede contener más lógica de negocio en el futuro,
    // por ahora, pasa directamente los datos validados al repositorio.
    const result = await cartRepository.upsertItem({
        sessionId: params.sessionId,
        userId: params.userId,
        mode: 'add',
        productId: params.productId,
        variantId: params.variantId,
        quantity: params.quantity,
        customPhotoId: params.customPhotoId,
        customPhotoUrl: params.customPhotoUrl
    });
    
    return result;
  },
};
