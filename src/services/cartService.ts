// src/services/cartService.ts
import { cartRepository } from '@/repositories/cartRepository';

interface ItemParams {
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
   * Agrega un artículo al carrito (modo 'add').
   * @param params - Los parámetros para agregar el artículo.
   * @returns El resultado de la operación del repositorio.
   */
  async addItem(params: ItemParams) {
    if (!params.sessionId && !params.userId) {
      throw new Error('Se requiere una sesión o un usuario para agregar al carrito.');
    }
    
    const result = await cartRepository.upsertItem({
        ...params,
        mode: 'add',
    });
    
    return result;
  },

  /**
   * Establece la cantidad de un artículo en el carrito (modo 'set').
   * Si la cantidad es 0, el SP eliminará el artículo.
   * @param params - Los parámetros para establecer la cantidad del artículo.
   * @returns El resultado de la operación del repositorio.
   */
  async setQuantity(params: ItemParams) {
    if (!params.sessionId && !params.userId) {
      throw new Error('Se requiere una sesión o un usuario para modificar el carrito.');
    }

    const result = await cartRepository.upsertItem({
        ...params,
        mode: 'set',
    });

    return result;
  }
};
