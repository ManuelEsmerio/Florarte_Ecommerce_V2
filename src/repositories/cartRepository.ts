// src/repositories/cartRepository.ts
import db from '@/lib/db';
import type { RowDataPacket } from 'mysql2/promise';

type UpsertParams = {
    sessionId: string | null;
    userId: number | null;
    mode: 'add' | 'set';
    productId: number;
    variantId: number | null;
    quantity: number;
    customPhotoId: number | null;
    customPhotoUrl: string | null;
}

type UpsertResult = {
    itemId: number | null;
    totalItems: number;
    subtotal: number;
    resultCode: number;
    message: string;
}

export const cartRepository = {
  /**
   * Llama al SP para añadir, actualizar o eliminar un ítem del carrito.
   * @param params - Los parámetros para el SP.
   * @returns El resultado de la operación desde el SP.
   */
  async upsertItem(params: UpsertParams): Promise<UpsertResult> {
    const { sessionId, userId, mode, productId, variantId, quantity, customPhotoId, customPhotoUrl } = params;
    const sql = 'CALL sp_Cart_UpsertItem(?, ?, ?, ?, ?, ?, ?, ?, @out_item_id, @out_items, @out_subtotal, @out_result, @out_message)';
    
    await db.query(sql, [
        sessionId,
        userId,
        mode,
        productId,
        variantId,
        quantity,
        customPhotoId,
        customPhotoUrl
    ]);
    
    const [[result]] = await db.query<RowDataPacket[]>('SELECT @out_item_id as itemId, @out_items as totalItems, @out_subtotal as subtotal, @out_result as resultCode, @out_message as message');

    return {
        itemId: result.itemId,
        totalItems: Number(result.totalItems || 0),
        subtotal: Number(result.subtotal || 0),
        resultCode: Number(result.resultCode),
        message: result.message
    };
  }
};
